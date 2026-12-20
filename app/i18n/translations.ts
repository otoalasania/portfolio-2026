export type Locale = "en" | "es";

export const translations = {
  en: {
    nav: {
      work: "Work",
      about: "About me",
      personal: "Personal",
      contact: "Contact",
      label: "Pages",
      skip: "Skip to content",
      menu: "Menu",
      close: "Close",
      expand: "Expand",
      minimize: "Minimize",
      openTo: "Looking for a new role",
      where: "Spain or remote",
      write: "Write me",
      latest: "Selected projects",
    },
    header: {
      switchLanguage: "Switch to Spanish",
      switchTheme: "Switch color theme",
      themeLight: "Light",
      themeDark: "Dark",
    },
    profile: {
      role: "Software Engineer ·\u00a0Frontend",
      bio: [
        "I'm Otar, a software engineer based in Alicante, originally from Georgia. I build production web apps with React, Next.js and TypeScript, and have done so for 4+ years.",
        "I'm open to new roles, on-site in Spain or remote, and I have the right to work in Spain.",
      ],
      bioShort:
        "Frontend developer based in Alicante. I build fast, accessible interfaces with clean UI engineering.",
    },
    work: {
      selected: "Selected work",
      allProjects: "All projects",
      sideLabel: "Side project",
      fields: {
        realEstate: "Real estate",
        education: "Education",
        government: "Government",
        drinks: "Food & drink",
        jobSearch: "Job search",
      },
      title: "Work",
      subtitle: "Some things I've built recently.",
      throwbackBefore: "And here's where it all started:",
      throwbackLink: "my first portfolio, 2021",
      closingNote:
        "Besides these, I've also built landing pages and company websites, and worked on smaller features, improvements and fixes across other projects.",
      yearLabel: "Year",
      stackLabel: "Stack",
      aboutLabel: "About the project",
      highlightsLabel: "Highlights",
      languagesLabel: "Languages",
      phoneLabel: "on a phone",
      filmLabel: "screen recording",
      pageLabel: "page from the live site",
      linksLabel: "Links",
      pause: "Pause",
      play: "Play",
      dragHint: "Drag or scroll",
      visitSite: "Visit site",
      moreWork: "More work",
      scrollHint: "Scroll for info",
      roleLabel: "Role",
      roles: {
        built: "Built by me",
        "main-contributor": "Main contributor",
        contributor: "Contributor",
      },
      items: {
        "jobtrack": {
          tagline: "A full-stack job tracker, from idea to launch.",
          description:
            "A full product I took from idea to production, with accounts, a Postgres database, a REST API and AI features. Built with Claude Code: I planned the features, reviewed every change and made the design and product decisions.",
          highlights: [
            "Gemini fills in the form from a pasted job posting and cleans up messy spreadsheets on import, with rate limits to control costs",
            "Table and drag-and-drop board, status history with notes, dashboard, data export, dark mode and a phone layout",
            "Every query scoped to the user, with Zod validation on the server",
            "49 unit tests, Playwright and CI on every push",
          ],
        },
        "white-square": {
          tagline: "Real estate platform with interactive apartment navigation.",
          description:
            "A real estate platform where buyers find an apartment by clicking through interactive plans, from the building down to the unit. I built the whole frontend solo, from zero to launch, and maintained it after that.",
          highlights: [
            "SVG plan selector (building → block → floor → unit), generated from CMS map data",
            "Apartment and commercial listings with filters kept in the URL, saved favourites and a MapLibre map",
            "PDF reports made on the server with Puppeteer, with caching and merged duplicate renders",
            "Lead forms with React Hook Form and Zod, sent through a server route that keeps the API key off the client",
            "SEO from the start: a sitemap per language, JSON-LD and a shared metadata builder",
          ],
        },
        "digital-academy": {
          tagline: "Education platform running in 4 countries.",
          description:
            "An education platform live in four countries, each with its own domain and content. I joined before the full launch and became one of the main developers on the project.",
          highlights: [
            "Shipped a new design and content for the Czech and Kazakh markets",
            "Kept that work on a separate CMS and test environment, so the live Georgian and UK sites were never affected",
            "Integrated installment payments with two Georgian banks, TBC and BOG",
            "Got a broken development branch working again: reviewed about 100 conflicting files so the team could test and release",
            "CMS migrations and content work for each country",
          ],
        },
        "maqro-city": {
          tagline: "Real estate site with an interactive apartment finder.",
          description:
            "A property site for a residential complex in Tbilisi, with separate \"live\" and \"investment\" content for different buyers. I built the full frontend and maintained it after launch. It was my first real estate build, and its apartment finder became the foundation for my later ones.",
          highlights: [
            "SVG apartment finder (building → block → floor → apartment) with filters",
            "Lead forms with Zod validation and UTM tracking",
            "PDF magazine viewer inside the site",
            "Content refreshes automatically when a visitor returns to a stale tab",
            "SEO: JSON-LD, 5 XML sitemaps and 301 redirects that normalize URLs",
          ],
        },
        "namr-gov": {
          tagline: "Government website for Georgia's mining and licensing agency.",
          description:
            "The official website of Georgia's national agency for mineral resources, covering licenses, auctions, geology and public information. I built it from scratch to launch.",
          highlights: [
            "About 13 pages fed from a headless CMS",
            "Layout that scales precisely from the 1440px desktop and 390px mobile designs",
            "Timeline and gallery sliders, with animations on scroll",
          ],
        },
        "efes-georgia": {
          tagline: "Corporate website for a beverage company.",
          description:
            "The corporate website of one of Georgia's biggest beverage companies. I was the main frontend contributor and ran much of the design QA before launch.",
          highlights: [
            "Careers section: vacancy pages and a job application form with CV upload",
            "Age check across the whole site, a contact form and a reusable SEO component on every page",
            "English and Georgian routing, including English slugs for Georgian content",
            "Coverage page with A–Z navigation in both languages, and CMS content modelling",
            "Pixel-level design checks, plus iOS and Safari fixes",
          ],
        },
        "maqro": {
          tagline: "Corporate site for a real estate group.",
          description:
            "The corporate website of Maqro Group, covering its development, construction, tourism and business sectors. I started the project and owned the frontend.",
          highlights: [
            "Rebuilt pages to match the design exactly",
            "Sector pages with a custom project carousel and video gallery",
            "SEO: Open Graph, hreflang and JSON-LD",
          ],
        },
        "maqro-promo": {
          tagline: "Promo landing page with a payment-plan calculator.",
          description:
            "A landing page I built for the Maqro City development. Its centerpiece is a calculator that shows buyers their payment plan.",
          highlights: [
            "Calculator that switches between USD and GEL at the National Bank of Georgia rate, with discount and installment math",
            "Contact form with Zod validation, a phone input with country codes and an email API route",
            "Media slider with separate mobile behavior, and an embedded map",
          ],
        },
        "healthy-water": {
          tagline: "Corporate site for a drinks producer.",
          description:
            "The corporate website of a Georgian drinks producer. I contributed polish and bug fixes across the main pages.",
          highlights: [
            "Fixes on the header and the product, export, about and factory pages",
            "Brand-specific product fields and optional page videos, driven by the CMS",
          ],
        },
        "nabeghlavi": {
          tagline: "History page for a mineral water brand.",
          description:
            "The History page of a well-known Georgian mineral water brand, and one of my first projects.",
          highlights: [
            "Scroll-animated banner and a year-by-year timeline",
            "Custom scroll hook that drives the page's animations",
            "Responsive history slider on the home page",
          ],
        },
      },
    },
    footer: {
      location: "Alicante, Spain",
    },
    cv: {
      toast: "CV.pdf, here you go",
      takeCv: "Download CV",
    },
    experience: {
      title: "Experience",
      at: "at",
      items: {
        "frontend-developer": {
          role: "Frontend Developer",
          desc: "Four years of turning designs into websites, and staying with them after launch. Every project taught me something, and each step forward felt like a small win.",
        },
        intern: {
          role: "Intern",
          desc: "Where it all began: my first months with the team, learning how real projects work.",
        },
      },
    },
    stack: { title: "Stack" },
    personal: {
      title: "Personal",
      belt: "Blue belt",
      text: "Outside of work, I train Brazilian jiu-jitsu. It's all problem-solving: stay calm, work out what's going wrong, try another way. Same as at my desk.",
    },
    contact: {
      title: "Contact",
      subtitle: "Got a role or a project in mind? Write me.",
      nameLabel: "Name",
      emailLabel: "Email",
      messageLabel: "Message",
      namePlaceholder: "Your name",
      emailPlaceholder: "you@company.com",
      messagePlaceholder: "The role or project, the team, the timing. Anything that helps.",
      sentTitle: "Message sent.",
      sentTo: "I'll reply to",
      again: "Write another",
      send: "Send message",
      sending: "Sending…",
      success: "Thanks, I'll get back to you soon.",
      error: "Something went wrong. You can email me directly at otar.alasania@gmail.com.",
      rateLimited: "That's a lot of messages in a short time. Please try again in a few minutes.",
      errors: {
        name: { required: "Please enter your name.", tooLong: "Keep your name under 100 characters." },
        email: {
          required: "Please enter your email.",
          invalid: "That email doesn't look right.",
          tooLong: "Keep your email under 200 characters.",
        },
        message: {
          required: "Please write a message.",
          tooShort: "Please write at least 10 characters.",
          tooLong: "Keep your message under 5000 characters.",
        },
      },
    },
  },
  es: {
    nav: {
      work: "Trabajo",
      about: "Sobre mí",
      personal: "Personal",
      contact: "Contacto",
      label: "Páginas",
      skip: "Saltar al contenido",
      menu: "Menú",
      close: "Cerrar",
      expand: "Ampliar",
      minimize: "Reducir",
      openTo: "Busco nuevo puesto",
      where: "España o remoto",
      write: "Escríbeme",
      latest: "Proyectos seleccionados",
    },
    header: {
      switchLanguage: "Cambiar a inglés",
      switchTheme: "Cambiar tema de color",
      themeLight: "Claro",
      themeDark: "Oscuro",
    },
    profile: {
      role: "Ingeniero de Software ·\u00a0Frontend",
      bio: [
        "Soy Otar, ingeniero de software con base en Alicante, originario de Georgia. Creo aplicaciones web en producción con React, Next.js y TypeScript desde hace más de 4 años.",
        "Estoy abierto a nuevos puestos, presenciales en España o en remoto, y tengo permiso de trabajo en España.",
      ],
      bioShort:
        "Desarrollador frontend con base en Alicante. Construyo interfaces rápidas y accesibles con una ingeniería de UI limpia.",
    },
    work: {
      selected: "Trabajo seleccionado",
      allProjects: "Todos los proyectos",
      sideLabel: "Proyecto personal",
      fields: {
        realEstate: "Inmobiliaria",
        education: "Educación",
        government: "Gobierno",
        drinks: "Alimentación y bebidas",
        jobSearch: "Búsqueda de empleo",
      },
      title: "Trabajo",
      subtitle: "Algunas cosas que he construido recientemente.",
      throwbackBefore: "Y aquí es donde empezó todo:",
      throwbackLink: "mi primer portfolio, 2021",
      closingNote:
        "Además de estos, también he creado landing pages y webs de empresa, y he trabajado en funcionalidades, mejoras y arreglos más pequeños en otros proyectos.",
      yearLabel: "Año",
      stackLabel: "Tecnologías",
      aboutLabel: "Sobre el proyecto",
      highlightsLabel: "Puntos clave",
      languagesLabel: "Idiomas",
      phoneLabel: "en el móvil",
      filmLabel: "grabación de pantalla",
      pageLabel: "página del sitio real",
      linksLabel: "Enlaces",
      pause: "Pausar",
      play: "Reproducir",
      dragHint: "Arrastra o desplaza",
      visitSite: "Ver sitio",
      moreWork: "Más trabajos",
      scrollHint: "Desliza para ver más",
      roleLabel: "Rol",
      roles: {
        built: "Creado por mí",
        "main-contributor": "Colaborador principal",
        contributor: "Colaborador",
      },
      items: {
        "jobtrack": {
          tagline: "Un gestor de candidaturas full-stack, de la idea al lanzamiento.",
          description:
            "Un producto completo que llevé de la idea a producción, con cuentas, base de datos Postgres, API REST y funciones de IA. Construido con Claude Code: yo planifiqué las funcionalidades, revisé cada cambio y tomé las decisiones de diseño y producto.",
          highlights: [
            "Gemini rellena el formulario a partir de una oferta pegada y limpia hojas de cálculo desordenadas al importar, con límites de uso para controlar el coste",
            "Tabla y tablero con arrastrar y soltar, historial de estados con notas, panel, exportación de datos, modo oscuro y diseño para móvil",
            "Cada consulta limitada al usuario, con validación con Zod en el servidor",
            "49 tests unitarios, Playwright y CI en cada push",
          ],
        },
        "white-square": {
          tagline: "Plataforma inmobiliaria con navegación interactiva de apartamentos.",
          description:
            "Una plataforma inmobiliaria donde el comprador encuentra apartamento navegando por planos interactivos, del edificio a la unidad. Construí todo el frontend yo solo, desde cero hasta el lanzamiento, y después lo mantuve.",
          highlights: [
            "Selector de planos SVG (edificio → bloque → planta → unidad), generado con datos del CMS",
            "Listados de apartamentos y locales con filtros en la URL, favoritos guardados y mapa MapLibre",
            "Informes en PDF generados en el servidor con Puppeteer, con caché y renderizados duplicados unificados",
            "Formularios de contacto con React Hook Form y Zod, enviados por una ruta de servidor que no expone la clave de la API en el cliente",
            "SEO desde el principio: un sitemap por idioma, JSON-LD y un generador de metadatos compartido",
          ],
        },
        "digital-academy": {
          tagline: "Plataforma educativa que funciona en 4 países.",
          description:
            "Una plataforma educativa activa en cuatro países, cada uno con su propio dominio y contenido. Me uní antes del lanzamiento completo y me convertí en uno de los desarrolladores principales del proyecto.",
          highlights: [
            "Entregué un nuevo diseño y contenido para los mercados checo y kazajo",
            "Mantuve ese trabajo en un CMS y un entorno de pruebas separados, sin afectar nunca a los sitios activos de Georgia y Reino Unido",
            "Integré pagos a plazos con dos bancos georgianos, TBC y BOG",
            "Recuperé una rama de desarrollo rota: revisé unos 100 archivos en conflicto para que el equipo pudiera probar y publicar",
            "Migraciones del CMS y trabajo de contenido para cada país",
          ],
        },
        "maqro-city": {
          tagline: "Sitio inmobiliario con buscador interactivo de apartamentos.",
          description:
            "Un sitio inmobiliario para un complejo residencial en Tiflis, con contenido separado para \"vivir\" e \"invertir\", según el comprador. Construí todo el frontend y lo mantuve después del lanzamiento. Fue mi primer proyecto inmobiliario, y su buscador de apartamentos se convirtió en la base de los siguientes.",
          highlights: [
            "Buscador de apartamentos SVG (edificio → bloque → planta → apartamento) con filtros",
            "Formularios de contacto con validación Zod y seguimiento UTM",
            "Visor de revista PDF integrado en el sitio",
            "El contenido se actualiza solo cuando el visitante vuelve a una pestaña antigua",
            "SEO: JSON-LD, 5 sitemaps XML y redirecciones 301 que normalizan las URLs",
          ],
        },
        "namr-gov": {
          tagline: "Web gubernamental de la agencia de minería y licencias de Georgia.",
          description:
            "La web oficial de la agencia nacional de recursos minerales de Georgia, con licencias, subastas, geología e información pública. La construí desde cero hasta el lanzamiento.",
          highlights: [
            "Unas 13 páginas alimentadas por un CMS headless",
            "Diseño que escala con precisión a partir de los diseños de 1440px (escritorio) y 390px (móvil)",
            "Sliders de línea de tiempo y galería, con animaciones al hacer scroll",
          ],
        },
        "efes-georgia": {
          tagline: "Sitio web corporativo de una empresa de bebidas.",
          description:
            "La web corporativa de una de las mayores empresas de bebidas de Georgia. Fui el colaborador principal del frontend y me encargué de gran parte del control de calidad del diseño antes del lanzamiento.",
          highlights: [
            "Sección de empleo: páginas de vacantes y formulario de solicitud con subida de CV",
            "Verificación de edad en todo el sitio, formulario de contacto y un componente SEO reutilizable en cada página",
            "Rutas en inglés y georgiano, con slugs en inglés para el contenido georgiano",
            "Página de cobertura con navegación de la A a la Z en ambos idiomas, y modelado de contenido en el CMS",
            "Revisión del diseño al píxel y correcciones para iOS y Safari",
          ],
        },
        "maqro": {
          tagline: "Sitio corporativo de un grupo inmobiliario.",
          description:
            "La web corporativa de Maqro Group, con sus sectores de desarrollo, construcción, turismo y negocios. Inicié el proyecto y fui responsable del frontend.",
          highlights: [
            "Reconstruí páginas para que coincidieran exactamente con el diseño",
            "Páginas de sector con carrusel de proyectos y galería de vídeos propios",
            "SEO: Open Graph, hreflang y JSON-LD",
          ],
        },
        "maqro-promo": {
          tagline: "Landing promocional con calculadora de planes de pago.",
          description:
            "Una landing que construí para el desarrollo Maqro City. Su pieza central es una calculadora que muestra al comprador su plan de pago.",
          highlights: [
            "Calculadora que cambia entre USD y GEL con el tipo del Banco Nacional de Georgia, con descuentos y cuotas",
            "Formulario de contacto con validación Zod, campo de teléfono con prefijos de país y una ruta API que envía el email",
            "Slider multimedia con comportamiento propio en móvil y un mapa integrado",
          ],
        },
        "healthy-water": {
          tagline: "Sitio corporativo de un productor de bebidas.",
          description:
            "La web corporativa de un productor de bebidas georgiano. Contribuí con mejoras de interfaz y corrección de errores en las páginas principales.",
          highlights: [
            "Correcciones en la cabecera y las páginas de producto, exportación, empresa y fábrica",
            "Campos de producto por marca y vídeos opcionales, gestionados desde el CMS",
          ],
        },
        "nabeghlavi": {
          tagline: "Página de historia de una marca de agua mineral.",
          description:
            "La página de Historia de una conocida marca georgiana de agua mineral, y uno de mis primeros proyectos.",
          highlights: [
            "Banner animado con el scroll y línea de tiempo año a año",
            "Hook de scroll propio que controla las animaciones de la página",
            "Slider de historia responsive en la página principal",
          ],
        },
      },
    },
    footer: {
      location: "Alicante, España",
    },
    cv: {
      toast: "CV.pdf, aquí lo tienes",
      takeCv: "Descargar CV",
    },
    experience: {
      title: "Experiencia",
      at: "en",
      items: {
        "frontend-developer": {
          role: "Desarrollador Frontend",
          desc: "Cuatro años convirtiendo diseños en sitios web y acompañándolos después del lanzamiento. Cada proyecto me enseñó algo, y cada paso adelante se sintió como una pequeña victoria.",
        },
        intern: {
          role: "Becario",
          desc: "Donde empezó todo: mis primeros meses con el equipo, aprendiendo cómo funcionan los proyectos reales.",
        },
      },
    },
    stack: { title: "Stack" },
    personal: {
      title: "Personal",
      belt: "Cinturón azul",
      text: "Fuera del trabajo entreno jiu-jitsu brasileño. Todo consiste en resolver problemas: mantener la calma, entender qué falla y probar de otra manera. Igual que en mi escritorio.",
    },
    contact: {
      title: "Contacto",
      subtitle: "¿Tienes un puesto o un proyecto en mente? Escríbeme.",
      nameLabel: "Nombre",
      emailLabel: "Correo electrónico",
      messageLabel: "Mensaje",
      namePlaceholder: "Tu nombre",
      emailPlaceholder: "tu@empresa.com",
      messagePlaceholder: "El puesto o proyecto, el equipo, los plazos. Todo lo que ayude.",
      sentTitle: "Mensaje enviado.",
      sentTo: "Responderé a",
      again: "Escribir otro",
      send: "Enviar mensaje",
      sending: "Enviando…",
      success: "Gracias, te responderé pronto.",
      error: "Algo salió mal. Puedes escribirme directamente a otar.alasania@gmail.com.",
      rateLimited: "Son muchos mensajes en poco tiempo. Inténtalo de nuevo en unos minutos.",
      errors: {
        name: { required: "Escribe tu nombre.", tooLong: "El nombre debe tener menos de 100 caracteres." },
        email: {
          required: "Escribe tu correo electrónico.",
          invalid: "Ese correo no parece válido.",
          tooLong: "El correo debe tener menos de 200 caracteres.",
        },
        message: {
          required: "Escribe un mensaje.",
          tooShort: "Escribe al menos 10 caracteres.",
          tooLong: "El mensaje debe tener menos de 5000 caracteres.",
        },
      },
    },
  },
};
