import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Proyectos - Joselmy Díaz",
  description: "Explora los proyectos de desarrollo web y aplicaciones creados por Joselmy Díaz",
  icons: "/favicon.png"
};

export default function ProjectsPage(): JSX.Element {
  const projects = [
    {
      id: 1,
      title: "Portfolio Personal",
      description: "Mi portfolio personal desarrollado con Next.js 15, TypeScript y CSS moderno. Incluye blog, proyectos y sistema de contacto.",
      technologies: ["Next.js", "TypeScript", "CSS3", "React"],
      image: "/favicon.png",
      github: "https://github.com/joselmy/portfolio",
      demo: "https://joselmy.com",
      featured: true
    },
    {
      id: 2,
      title: "Río Cola de Pato",
      description: "Sitio web informativo sobre el destino turístico natural dominicano, enfocado en ecoturismo sostenible.",
      technologies: ["React", "HTML5", "CSS3", "JavaScript"],
      image: "/favicon.png",
      github: "https://github.com/joselmy/rio-cola-pato",
      demo: "https://rio-cola-pato.vercel.app",
      featured: true
    },
    {
      id: 3,
      title: "Sistema de Chat en Tiempo Real",
      description: "Aplicación de chat con Socket.IO que permite comunicación en tiempo real entre múltiples usuarios.",
      technologies: ["Socket.IO", "Node.js", "Express", "React"],
      image: "/favicon.png",
      github: "https://github.com/joselmy/realtime-chat",
      demo: "https://chat.joselmy.com",
      featured: false
    },
    {
      id: 4,
      title: "Dashboard de Análisis",
      description: "Panel de control con gráficos interactivos para visualización de datos y métricas en tiempo real.",
      technologies: ["React", "Chart.js", "TypeScript", "API REST"],
      image: "/favicon.png",
      github: "https://github.com/joselmy/analytics-dashboard",
      demo: "https://dashboard.joselmy.com",
      featured: false
    }
  ];

  return (
    <div className="projects-page">
      <div className="container">
        <header className="projects-header">
          <h1>Mis Proyectos</h1>
          <p className="subtitle">
            Una colección de proyectos que demuestran mis habilidades en desarrollo web
          </p>
        </header>

        <section className="featured-projects">
          <h2>Proyectos Destacados</h2>
          <div className="featured-grid">
            {projects.filter(p => p.featured).map(project => (
              <div key={project.id} className="project-card featured">
                <div className="project-image">
                  <Image 
                    src={project.image} 
                    alt={project.title}
                    width={400}
                    height={250}
                  />
                </div>
                <div className="project-content">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <div className="tech-stack">
                    {project.technologies.map(tech => (
                      <span key={tech} className="tech-tag">{tech}</span>
                    ))}
                  </div>
                  <div className="project-links">
                    <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                      Ver Código
                    </a>
                    <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn-primary">
                      Ver Demo
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="all-projects">
          <h2>Otros Proyectos</h2>
          <div className="projects-grid">
            {projects.filter(p => !p.featured).map(project => (
              <div key={project.id} className="project-card">
                <div className="project-image">
                  <Image 
                    src={project.image} 
                    alt={project.title}
                    width={300}
                    height={200}
                  />
                </div>
                <div className="project-content">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <div className="tech-stack">
                    {project.technologies.map(tech => (
                      <span key={tech} className="tech-tag">{tech}</span>
                    ))}
                  </div>
                  <div className="project-links">
                    <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                      Código
                    </a>
                    <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn-primary">
                      Demo
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="cta-section">
          <h2>¿Interesado en colaborar?</h2>
          <p>Siempre estoy abierto a nuevas oportunidades y proyectos interesantes.</p>
          <a href="/contact" className="btn-cta">
            Hablemos
          </a>
        </section>
      </div>
    </div>
  );
}