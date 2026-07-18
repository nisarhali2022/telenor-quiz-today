function getRequiredEnv(name) {
  const value = String(process.env[name] || '').trim()
  if (!value) throw new Error(`${name} is required.`)
  return value
}

function normalizeDomain(value) {
  return String(value).trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '')
}

function hasPositiveDimension(value) {
  return Number.isFinite(Number(value)) && Number(value) > 0
}

async function main() {
  const supabaseUrl = getRequiredEnv('NEXT_PUBLIC_SUPABASE_URL').replace(/\/$/, '')
  const anonKey = getRequiredEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
  const domain = normalizeDomain(getRequiredEnv('CMS_SITE_DOMAIN'))
  const strict = process.argv.includes('--strict')

  async function rpc(functionName, body) {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${functionName}`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
    if (!response.ok) throw new Error(`${functionName} failed with ${response.status}.`)
    return response.json()
  }

  const index = await rpc('list_public_content_index', { domain })
  const resources = [
    ...(index.templates || []).map((item) => ({ type: 'template', path: item.path, image: item.image })),
    ...(index.pages || []).map((item) => ({ type: 'page', path: item.path, image: item.image })),
    ...(index.posts || []).map((item) => ({
      type: 'post',
      path: `/${item.categorySlug}/${item.slug}`,
      image: item.image,
    })),
  ]

  const issues = resources
    .filter((resource) => resource.image?.url)
    .filter((resource) => (
      !hasPositiveDimension(resource.image.width) || !hasPositiveDimension(resource.image.height)
    ))
    .map((resource) => ({
      type: resource.type,
      path: resource.path,
      imageUrl: resource.image.url,
      width: resource.image.width ?? null,
      height: resource.image.height ?? null,
    }))

  console.log(JSON.stringify({
    domain,
    checkedResources: resources.length,
    checkedImages: resources.filter((resource) => resource.image?.url).length,
    missingDimensions: issues,
  }, null, 2))

  if (strict && issues.length > 0) process.exitCode = 1
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
