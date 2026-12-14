(() => {
  // The order matches the ten icons in technologies.svg. A lesson is a
  // teaching example, so give it a direct link as well as the project scene.
  const technologies = [
    {
      name: 'Rust',
      description: 'Rust models application state in Daedlo, compares request edits in Stoplight and measures API response times in rusta-pitest.',
      projects: ['Daedlo', 'Stoplight', 'rusta-pitest']
    },
    {
      name: 'TypeScript',
      description: 'I use TypeScript to connect Stoplight to Chrome’s extension APIs and to give developers a typed client for SleepAPI.',
      projects: ['Stoplight', 'SleepAPI']
    },
    {
      name: 'Node.js',
      description: 'Daedlo uses Node.js to drive Playwright. In SeeRunTime, you can follow a file read from the worker pool back to the event loop.',
      projects: ['Daedlo', 'SeeRunTime'],
      lesson: ['node', 'io']
    },
    {
      name: 'Docker',
      description: 'Docker runs SleepAPI locally and provides a Linux environment where eBPF Tracker can record a service’s system calls.',
      projects: ['SleepAPI', 'eBPF Tracker']
    },
    {
      name: 'PostgreSQL',
      description: 'In SeeRunTime, two queries read the same row. Step through a concurrent update to see why the queries return different values.',
      lesson: ['postgres', 'snapshot']
    },
    {
      name: 'Kubernetes',
      description: 'Delete a pod in SeeRunTime and follow the controller as it creates a replacement to restore the desired replica count.',
      lesson: ['kubernetes', 'recover']
    },
    {
      name: 'MongoDB',
      description: 'Follow a write through a replica set in SeeRunTime and see when the primary can acknowledge a majority write.',
      lesson: ['mongodb', 'majority']
    },
    {
      name: 'GraphQL',
      description: 'SeeRunTime follows a nested GraphQL query from validation through field resolution to the final response.',
      lesson: ['graphql', 'nested']
    },
    {
      name: 'Redis',
      description: 'Trace two reads of the same key in SeeRunTime. The first loads data from the database, and the second finds it in Redis.',
      lesson: ['redis', 'hit']
    },
    {
      name: 'RabbitMQ',
      description: 'In SeeRunTime, a consumer crashes after saving a change but before acknowledging the message. Watch RabbitMQ redeliver it.',
      lesson: ['rabbitmq', 'redelivery']
    }
  ];

  const map = document.querySelector('#technology-map');
  const picker = map.querySelector('.technology-picker');
  const description = map.querySelector('.technology-info p');
  const links = map.querySelector('.technology-links');

  function link(label, href, external = false) {
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.textContent = label;
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = external ? '↗' : '↑';
    anchor.append(arrow);
    return anchor;
  }

  function select({name, description: text, projects = ['SeeRunTime'], lesson}) {
    description.textContent = text;
    links.replaceChildren(...projects.map(project =>
      link(project, '#scene/' + project.toLowerCase().replaceAll(' ', '-'))
    ));
    if (lesson) {
      const [model, scenario] = lesson;
      const params = new URLSearchParams({v: '1', model, scenario});
      links.append(link(name + ' lesson', 'https://seeruntime.com/#' + params, true));
    }
  }

  technologies.forEach((tech, index) => {
    const label = document.createElement('label');
    const choice = document.createElement('input');
    choice.type = 'radio';
    choice.name = 'technology';
    choice.value = tech.name;
    choice.checked = index === 0;
    choice.addEventListener('change', () => select(tech));
    const icon = document.createElement('span');
    icon.style.backgroundPosition = (index * 100 / (technologies.length - 1)) + '% 0';
    label.append(choice, icon, tech.name);
    picker.append(label);
  });

  select(technologies[0]);
  map.hidden = false;
  document.querySelector('footer .stack > img').hidden = true;
  document.querySelector('footer .clients-label').hidden = false;
})();
