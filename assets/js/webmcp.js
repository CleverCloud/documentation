// Tools for the AI agent of the browser, declared with WebMCP: https://webmachinelearning.github.io/webmcp/
// They only read the documentation or open a page: the user stays in control of what happens in the Console.
// The pages of www.clever.cloud outside the documentation load this script too, from /developers/webmcp.js.

(function () {
  const context = document.modelContext;
  if (typeof context?.registerTool !== 'function') return;

  const consoleUrl = 'https://console.clever-cloud.com';
  const base = '{{ site.Home.RelPermalink }}';
  const skillsIndex = '{{ (site.Home.OutputFormats.Get "agentskills").RelPermalink }}';
  const absolute = (path) => new URL(path, location.origin).href;

  // Accepts what agents send: a full URL, a path with or without /developers/, or the address of the Markdown version
  function parsePage(page) {
    const { pathname, hash } = new URL(page, location.origin);
    const path = pathname.replace(/\/(index\.html(\.md)?)?$/, '') + '/';
    return { path: path.startsWith(base) ? path : base + path.slice(1), anchor: decodeURIComponent(hash.slice(1)) };
  }

  async function fetchText(url, signal) {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`${absolute(url)} answers ${response.status}`);
    return response.text();
  }

  async function fetchPage(path, file, signal) {
    return fetchText(path + file, signal).catch(() => {
      throw new Error(`No documentation page at ${absolute(path)}. Find its address with search_docs.`);
    });
  }

  // The Markdown version has no anchors: the heading is found by its position in the HTML version.
  // Returns null when the anchor is unknown, or when both versions don't have the same headings.
  async function extractSection(markdown, path, anchor, signal) {
    const html = new DOMParser().parseFromString(await fetchText(path, signal), 'text/html');
    const ids = [...html.querySelectorAll('[data-hextra-search-id]')].map((heading) => heading.dataset.hextraSearchId);

    const lines = markdown.split('\n');
    const headings = [];
    let fence = null;
    lines.forEach((line, index) => {
      const marker = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
      if (marker && !fence) fence = marker;
      else if (marker?.startsWith(fence)) fence = null;
      else if (!fence && /^#{2,6} /.test(line)) headings.push({ index, level: line.indexOf(' ') });
    });

    const position = ids.indexOf(anchor);
    if (position === -1 || ids.length !== headings.length) return null;

    const start = headings[position];
    const end = headings.slice(position + 1).find((heading) => heading.level <= start.level);
    return lines.slice(start.index, end?.index).join('\n').trim();
  }

  // Outside the documentation, the search engine is missing. Its files change name with the content: a page of the
  // documentation gives the current ones.
  async function loadSearch() {
    if (window.hextraSearch) return;
    const html = new DOMParser().parseFromString(await fetchText(`${base}doc/`), 'text/html');
    for (const { src, integrity } of html.querySelectorAll('script[src*="/flexsearch."], script[src*=".search."]')) {
      await new Promise((resolve, reject) => {
        const script = Object.assign(document.createElement('script'), { src, integrity, onload: resolve });
        script.onerror = () => reject(new Error(`The search engine is not available. Use ${absolute(`${base}llms.txt`)}`));
        document.head.append(script);
      });
    }
  }

  // The navigation waits for the next task, so that the agent gets the result before the page goes away.
  // A cancelled call must not move the user's tab.
  function open(url, message, signal) {
    setTimeout(() => signal?.aborted || location.assign(url));
    return message;
  }

  const tools = [
    {
      name: 'search_docs',
      title: 'Search the documentation',
      description:
        'Search the Clever Cloud documentation and guides. Returns pages and their matching sections, to read with read_page. Use a few English keywords, such as "cron" or "postgresql backup", rather than a sentence.',
      inputSchema: {
        type: 'object',
        properties: { query: { type: 'string', description: 'One to three English keywords' } },
        required: ['query'],
      },
      annotations: { readOnlyHint: true },
      async execute({ query }) {
        await loadSearch();
        const pages = await window.hextraSearch.search(query);
        if (pages.length === 0) return 'No result. Try fewer or other English keywords.';
        return pages.slice(0, 8).map(({ title, route, matches }) => {
          // A section appears once per matching paragraph: the map keeps it once
          const sections = new Map(matches.map((match) => [match.route, match.title]));
          sections.delete(route);
          return {
            title,
            url: absolute(route),
            sections: [...sections].slice(0, 3).map(([route, title]) => ({ title, url: absolute(route) })),
          };
        });
      },
    },
    {
      name: 'read_page',
      title: 'Read a documentation page',
      description:
        'Read a page of the Clever Cloud documentation as Markdown. With an anchor in its address, as in the sections search_docs returns, it reads only this section, which suits long pages.',
      inputSchema: {
        type: 'object',
        properties: { page: { type: 'string', description: 'URL or path, such as /doc/manage/cron/' } },
        required: ['page'],
      },
      annotations: { readOnlyHint: true },
      async execute({ page }, { signal } = {}) {
        const { path, anchor } = parsePage(page);
        const markdown = await fetchPage(path, 'index.html.md', signal);
        return (anchor && (await extractSection(markdown, path, anchor, signal))) || markdown;
      },
    },
    {
      name: 'read_skill',
      title: 'Read a skill',
      description:
        'Read the instructions Clever Cloud writes for AI agents: "clever-cloud" to write code that suits the platform, "clever-tools" to use the CLI. Without a name, lists the available skills.',
      inputSchema: {
        type: 'object',
        properties: { name: { type: 'string', description: 'Name of the skill' } },
      },
      annotations: { readOnlyHint: true },
      async execute({ name }, { signal } = {}) {
        const { skills } = JSON.parse(await fetchText(skillsIndex, signal));
        const skill = skills.find((skill) => skill.name === name);
        return skill ? fetchText(skill.url, signal) : skills.map(({ name, description }) => ({ name, description }));
      },
    },
    {
      name: 'open_page',
      title: 'Open a documentation page',
      description: 'Show a page of the Clever Cloud documentation to the user, in the current tab.',
      inputSchema: {
        type: 'object',
        properties: { page: { type: 'string', description: 'URL or path, with an anchor to show a section' } },
        required: ['page'],
      },
      async execute({ page }, { signal } = {}) {
        const { path, anchor } = parsePage(page);
        await fetchPage(path, '', signal);
        const url = absolute(anchor ? `${path}#${anchor}` : path);
        return open(url, `Opening ${url}`, signal);
      },
    },
    {
      name: 'open_resource',
      title: 'Open a resource in the Console',
      description:
        'Show one of their applications, add-ons, or organisations to the user, in the Clever Cloud Console. Leaves the current page. The user may have to log in.',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID starting with app_, addon_, orga_, or user_ (personal space)' },
        },
        required: ['id'],
      },
      async execute({ id }, { signal } = {}) {
        if (!/^[a-z][a-z0-9]*_[\w-]+$/i.test(id)) throw new Error(`"${id}" isn't the ID of a Clever Cloud resource.`);
        if (/^(orga|user)_/.test(id)) {
          const url = `${consoleUrl}/organisations/${id}`;
          return open(url, `Opening ${url}`, signal);
        }
        const url = `${consoleUrl}/goto/${id}`;
        const message = `Opening ${url}. The Console shows its home page if this user can't access the resource.`;
        return open(url, message, signal);
      },
    },
    {
      name: 'open_creation_form',
      title: 'Open a creation form in the Console',
      description:
        'Open the form that creates an application or an add-on in the Clever Cloud Console, with the given fields filled in. Creates nothing: the user chooses the organisation, checks the form and its price, and confirms. Leaves the current page.',
      inputSchema: {
        type: 'object',
        properties: {
          product: {
            type: 'string',
            description: 'Such as node, python, php, docker, static, java-maven, postgresql, redis, cellar, or keycloak',
          },
          name: { type: 'string', description: 'Name of the application or add-on' },
          size: {
            type: 'string',
            enum: ['pico', 'nano', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
            description: 'Size of the instances, for an application',
          },
          plan: { type: 'string', description: 'Plan of an add-on, such as dev' },
          zone: { type: 'string', description: 'Such as par (Paris, the default), mtl, sgp, or syd' },
        },
        required: ['product'],
      },
      async execute({ product, ...fields }, { signal } = {}) {
        const url = new URL(`/create/${encodeURIComponent(product.toLowerCase())}`, consoleUrl);
        for (const field of ['name', 'size', 'plan', 'zone']) {
          if (fields[field]) url.searchParams.set(field, fields[field]);
        }
        return open(url.href, `Opening ${url.href}. Nothing is created until the user confirms the form.`, signal);
      },
    },
  ];

  // The browser hides the message of an exception from the agent, which needs it to correct its call
  const register = ({ execute, ...tool }, options) =>
    context.registerTool(
      { ...tool, execute: (...args) => execute(...args).catch((error) => `Error: ${error.message}`) },
      options,
    );

  // All the tools or none: an agent must not find half of them
  const controller = new AbortController();
  Promise.all(tools.map((tool) => register(tool, { signal: controller.signal }))).catch((error) => {
    controller.abort();
    console.warn('WebMCP tools not available:', error);
  });
})();
