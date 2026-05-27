export type CIStatus = 'success' | 'failure' | 'pending' | 'unknown'

export interface PullRequest {
  id: number
  number: number
  title: string
  repo: string
  url: string
  author: string
  createdAt: string
  isDraft: boolean
  reviewState: 'review_requested' | 'changes_requested' | 'approved' | 'none'
}

export interface RepoCI {
  repo: string
  branch: string
  status: CIStatus
  conclusion: string | null
  runUrl: string
  updatedAt: string
}

export interface GitHubData {
  pullRequests: PullRequest[]
  ciStatuses: RepoCI[]
  rateLimit: { remaining: number; limit: number }
}

async function ghFetch(path: string, token: string) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  })
  if (!res.ok) {
    if (res.status === 401) throw new Error('Invalid GitHub token')
    if (res.status === 403) throw new Error('GitHub rate limit exceeded')
    throw new Error(`GitHub API error: ${res.status}`)
  }
  return res.json()
}

function mapCIConclusion(conclusion: string | null, status: string): CIStatus {
  if (status === 'in_progress' || status === 'queued') return 'pending'
  if (conclusion === 'success') return 'success'
  if (conclusion === 'failure' || conclusion === 'timed_out') return 'failure'
  return 'unknown'
}

export async function fetchGitHubData(
  token: string,
  username: string,
  watchedRepos: string[]
): Promise<GitHubData> {
  if (!token || !username) throw new Error('GitHub token and username required')

  // Fetch PRs: authored by user OR review requested
  const [authoredRes, reviewRes] = await Promise.allSettled([
    ghFetch(
      `/search/issues?q=is:pr+is:open+author:${username}&per_page=10&sort=updated`,
      token
    ),
    ghFetch(
      `/search/issues?q=is:pr+is:open+review-requested:${username}&per_page=10&sort=updated`,
      token
    ),
  ])

  const prMap = new Map<number, PullRequest>()

  const processPRItems = (items: any[], reviewState: PullRequest['reviewState']) => {
    for (const item of items) {
      if (prMap.has(item.id)) continue
      const repoParts = item.repository_url.split('/')
      prMap.set(item.id, {
        id: item.id,
        number: item.number,
        title: item.title,
        repo: `${repoParts[repoParts.length - 2]}/${repoParts[repoParts.length - 1]}`,
        url: item.html_url,
        author: item.user.login,
        createdAt: item.created_at,
        isDraft: item.draft ?? false,
        reviewState,
      })
    }
  }

  if (authoredRes.status === 'fulfilled') processPRItems(authoredRes.value.items ?? [], 'none')
  if (reviewRes.status === 'fulfilled') processPRItems(reviewRes.value.items ?? [], 'review_requested')

  // Fetch CI for watched repos
  const ciStatuses: RepoCI[] = []
  await Promise.allSettled(
    watchedRepos.map(async (repo) => {
      try {
        const runs = await ghFetch(
          `/repos/${repo}/actions/runs?per_page=5&branch=main`,
          token
        )
        const latest = runs.workflow_runs?.[0]
        if (latest) {
          ciStatuses.push({
            repo,
            branch: latest.head_branch,
            status: mapCIConclusion(latest.conclusion, latest.status),
            conclusion: latest.conclusion,
            runUrl: latest.html_url,
            updatedAt: latest.updated_at,
          })
        }
      } catch {
        ciStatuses.push({
          repo,
          branch: 'main',
          status: 'unknown',
          conclusion: null,
          runUrl: `https://github.com/${repo}/actions`,
          updatedAt: new Date().toISOString(),
        })
      }
    })
  )

  // Rate limit check
  const rateData = await ghFetch('/rate_limit', token)

  return {
    pullRequests: Array.from(prMap.values()).slice(0, 10),
    ciStatuses,
    rateLimit: {
      remaining: rateData.rate?.remaining ?? 0,
      limit: rateData.rate?.limit ?? 5000,
    },
  }
}