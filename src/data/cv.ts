// Única fuente de verdad del CV. Edita aquí y la página /cv se actualiza sola.
// Las fechas "desde" permiten calcular la edad y las duraciones automáticamente.

export const BIRTH = { year: 1995, month: 6, day: 5 };

export function calcAge(now: Date = new Date()): number {
  let age = now.getFullYear() - BIRTH.year;
  const m = now.getMonth() + 1;
  if (m < BIRTH.month || (m === BIRTH.month && now.getDate() < BIRTH.day)) age--;
  return age;
}

export const PROFILE = {
  name: "Hrist Joy Bartra Saavedra",
  summary:
    "Como desarrollador de software, soy un profesional dedicado y autodidacta, en constante búsqueda de nuevos conocimientos y tendencias en el campo de la programación. Mi pasión por la tecnología me impulsa a estar al tanto de las últimas innovaciones y mejores prácticas en desarrollo.",
  birthplace: "Ucayali, Perú",
  city: "Lima, Perú",
  phone: "956547311",
  email: "hristbartra@gmail.com",
};

export const SKILLS = [
  {
    title: "Tecnologías",
    items: ["Java", "JavaScript", "PHP", "Angular", "Spring Boot", "Quarkus", "API REST", "JUnit", "Mockito", "Postman", "IA", "WebFlux"],
  },
  {
    title: "Base de datos",
    items: ["MariaDB", "MySQL", "Oracle", "Teradata", "Informix", "SQL Server"],
  },
  {
    title: "Otros",
    items: ["Scrum", "GitHub", "GitLab", "Jira", "SDD", "BDD"],
  },
];

export const SOFT_SKILLS = [
  "Comunicación y escucha activa",
  "Planificación y gestión del tiempo",
  "Manejo del estrés",
];

export interface CvProject {
  name: string;
  period: string; // texto; "Actualmente" se mantiene tal cual
  intro?: string;
  tasksTitle?: string;
  tasks?: string[];
  tech?: string;
}

export interface CvJob {
  company: string;
  place: string;
  role: string;
  from: number;
  to: number | null; // null = actualmente
  about: string;
  lead: string;
  projects: CvProject[];
}

export const JOBS: CvJob[] = [
  {
    company: "INDRA",
    place: "LIMA, PERÚ",
    role: "INGENIERO DEVELOPER – FULLSTACK",
    from: 2023,
    to: null,
    about: "Empresa de transformación digital que ofrece soluciones innovadoras a otras empresas.",
    lead: "Durante este periodo participé en los siguientes proyectos de MIBANCO:",
    projects: [
      {
        name: "Neobanco",
        period: "2025 – Actualmente",
        intro:
          "Proyecto enfocado en crear un banco por WhatsApp, con el funcionamiento completo de una app bancaria dentro de ese canal. Fue el primer banco en el Perú en lograrlo.",
        tasks: [
          "Desarrollo microservicios y APIs que conectan la capa de Experiencia con el core bancario, para llevar los flujos existentes al nuevo canal.",
          "Desarrollo nuevas versiones de APIs y microservicios en las capas EXP, PROD, SD y SYS que conectan con el core bancario, siguiendo los lineamientos BIAN.",
        ],
      },
      {
        name: "MIBANCOLAB",
        period: "2024 – 2025",
        intro:
          "Proyecto de incubación de Mibanco: se creaba un piloto, se probaba y se evaluaba su impacto; de lo contrario, se planteaban nuevos proyectos.",
        tasks: [
          "Creé el sistema de puntuación de los ADN para que puedan visualizar sus bonos.",
          "Implementé landing pages para las premiaciones y la acumulación de puntos de los mejores colaboradores de todas las sedes, donde podían canjear los puntos ganados por productividad.",
          "Proyecto semilla: una landing donde las personas realizaban solicitudes de préstamo, con evaluaciones integradas, dirigida a pequeños empresarios.",
          "Desarrollé la simulación de préstamos: una calculadora que evaluaba los productos disponibles para el cliente y calculaba el préstamo y las cuotas hasta llegar a la solicitud.",
          "Creé la Academia del Progreso: una landing para educar a emprendedores y ofrecerles certificados en línea.",
        ],
      },
      {
        name: "YEVO MIBANCO",
        period: "2023 – 2024",
        intro:
          "Landing pages para emprendedores que buscan asesorías, simulaciones y solicitudes de préstamo, hecha en Angular con Java sobre la nube de Azure.",
        tasks: [
          "Encargado del frontend. Desarrollé un flujo para que los bodegueros vean los precios actuales del mercado, sincronizado con páginas del Estado para obtener información actualizada de los mercados de Lima. Para ello desarrollé microservicios y Azure Functions.",
          "Mejoras de autenticación e integración de OTP para nuevos registros.",
          "Mantenimiento de los microservicios y nuevas mejoras en el registro de solicitudes.",
        ],
        tech: "Visual Studio Code, GitLab, SQL, Java 11-17-21, Jira, JUnit, Mockito, Scrum, Spring Boot, Azure, TDD, Angular 16-17, GitHub Copilot, IA, SDD.",
      },
    ],
  },
  {
    company: "CANVIA",
    place: "LIMA, PERÚ",
    role: "ANALISTA PROGRAMADOR – FULLSTACK",
    from: 2022,
    to: 2023,
    about: "Empresa de transformación digital que ofrece soluciones innovadoras a otras empresas.",
    lead: "Durante este periodo participé en el siguiente proyecto:",
    projects: [
      {
        name: "Sistema de Perfilamiento",
        period: "2022 – 2023",
        intro:
          "Proyecto de INER orientado a la gestión de riesgo: evalúa los perfiles de los contribuyentes según sus indicadores y muestra su perfil de riesgo.",
        tasks: [
          "Desarrollé y di mantenimiento a los servicios necesarios para capturar y almacenar las variables relevantes del sistema.",
          "Implementé algoritmos y lógica de negocio para agrupar las variables de manera eficiente y estructurada, lo que facilita su análisis y evaluación posterior.",
          "Colaboré en la creación de nuevos reportes que presentan de forma clara y concisa los perfiles de riesgo de los contribuyentes.",
          "Pruebas unitarias.",
        ],
        tech: "Eclipse, GitLab, Oracle, Java 8, Jira, JUnit, Mockito, Scrum, Spring Framework, Teradata, WebLogic, TDD.",
      },
    ],
  },
  {
    company: "GLOBAL HITSS",
    place: "LIMA, PERÚ",
    role: "ANALISTA PROGRAMADOR JAVA",
    from: 2021,
    to: 2022,
    about: "Empresa del grupo América Móvil que brinda servicios de transformación digital.",
    lead: "Durante este periodo participé en el siguiente proyecto:",
    projects: [
      {
        name: "SIAC",
        period: "2021 – 2022",
        intro: "Sistema de atención al cliente de Claro Perú.",
        tasks: [
          "Desarrollé consultas y optimizaciones en la capa de acceso a datos para mejorar el rendimiento y la eficiencia en la obtención de información de la base de datos.",
          "Fui responsable de diseñar y desarrollar nuevos servicios para implementar promociones o productos en el sistema.",
          "Trabajé en la optimización y mejora de los procesos batch encargados de generar las boletas de los clientes.",
          "Colaboré en la creación de servicios para generar reportes y análisis de datos relevantes para la toma de decisiones.",
        ],
        tech: "Java, Postman, GitHub, JUnit, Zoom, Eclipse, Spring Boot, Spring.",
      },
    ],
  },
  {
    company: "REPRESENTACIONES VARGAS S.A.",
    place: "UCAYALI, PERÚ",
    role: "ANALISTA PROGRAMADOR",
    from: 2016,
    to: 2021,
    about:
      "Grupo Vargas es una corporación con más de cinco décadas en el mercado nacional, líder en el sector retail de electrodomésticos, ferretería, motocicletas y automóviles en la zona oriente y en Lima.",
    lead: "Durante este periodo participé en los siguientes proyectos:",
    projects: [
      {
        name: "Servicios REST del módulo de reportes gerenciales",
        period: "2020 – 2021",
        intro:
          "Desarrollo de un módulo gerencial para visualizar KPI de ventas, cuentas por cobrar, rendimiento y recaudación.",
        tasks: [
          "Encargado de implementar y configurar los servicios con Spring Security para gestionar la autenticación y autorización de los usuarios del módulo gerencial.",
          "Desarrollé los microservicios que obtienen y procesan los datos necesarios para los reportes del dashboard de KPI.",
          "Desarrollé las vistas y los componentes de frontend necesarios para visualizar los KPI de ventas, cuentas por cobrar, rendimiento y recaudación.",
        ],
        tech: "Java 11, Spring Boot, JPA, Spring Security, Maven, Eclipse, SQL Server, Postman, GitLab, Angular 10, Visual Studio Code, Node.js, Bootstrap.",
      },
      {
        name: "Implementación de un sistema Helpdesk de código abierto",
        period: "2019",
        intro: "Implementación de un sistema de ayuda de código abierto para la gestión de incidentes.",
        tasks: [
          "Encargado de la implementación y la capacitación: lo desplegué en nuestro hosting, lo adapté al negocio de la empresa, mejoré las plantillas de los reportes, capacité a los administradores y di seguimiento al cumplimiento de los objetivos esperados.",
        ],
        tech: "PHP 5.6, MariaDB, FileZilla, XAMPP, Visual Studio Code, GitLab.",
      },
      {
        name: "Sistema piloto de evaluación de postulantes",
        period: "2018",
        intro:
          "Implementación de un sistema web piloto para la evaluación psicológica de nuevos postulantes. Mi tarea principal fue analizar, desarrollar e implementar: analizar los tests de evaluación, llevar su lógica al lenguaje de programación, programarla, crear la base de datos y la vista para el usuario.",
        tech: "PHP, JavaScript, HTML, Bootstrap, MySQL, XAMPP.",
      },
      {
        name: "Implementación, ejecución y control de intranet",
        period: "2016 – 2018",
        intro:
          "Implementación de un plan de mantenimiento de todos los equipos informáticos del grupo Credivargas, con su seguimiento a lo largo del tiempo. Tenía a cargo un grupo de técnicos para realizar el mantenimiento, llevar el control y el diagnóstico de cada equipo, y migrar la información a un sistema web.",
        tech: "PHP, MariaDB, XAMPP, Visual Studio Code, GitLab, CSS, HTML.",
      },
    ],
  },
];

export const EDUCATION = {
  year: "2022",
  degree: "Bachiller en Ingeniería de Sistemas",
  school: "Universidad Nacional de Ucayali",
};

export const LANGUAGES = ["Español: nativo", "Inglés: nivel básico"];
export const HOBBIES = ["Familia", "Escuchar música", "Ver películas"];

/** "Actualmente" si sigue vigente; si no, año inicial – final. */
export function jobPeriod(j: CvJob): string {
  return `(${j.from} – ${j.to ?? "Actualmente"})`;
}
