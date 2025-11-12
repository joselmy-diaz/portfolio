import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contacto - Joselmy Díaz",
  description: "Ponte en contacto conmigo para proyectos de desarrollo web y colaboraciones",
  icons: "/favicon.png"
};

export default function ContactPage(): JSX.Element {
  return (
    <div className="contact-page">
      <div className="container">
        <header className="contact-header">
          <h1>Contacto</h1>
          <p className="subtitle">¿Tienes un proyecto en mente? ¡Hablemos!</p>
        </header>

        <div className="contact-content">
          <div className="contact-form-section">
            <h2>Envíame un mensaje</h2>
            <form className="contact-form">
              <div className="form-group">
                <label htmlFor="name">Nombre</label>
                <input 
                  type="text" 
                  id="name" 
                  name="name" 
                  required 
                  placeholder="Tu nombre completo"
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input 
                  type="email" 
                  id="email" 
                  name="email" 
                  required 
                  placeholder="tu@email.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="subject">Asunto</label>
                <input 
                  type="text" 
                  id="subject" 
                  name="subject" 
                  required 
                  placeholder="¿De qué quieres hablar?"
                />
              </div>

              <div className="form-group">
                <label htmlFor="message">Mensaje</label>
                <textarea 
                  id="message" 
                  name="message" 
                  rows={6} 
                  required 
                  placeholder="Cuéntame sobre tu proyecto o idea..."
                ></textarea>
              </div>

              <button type="submit" className="submit-btn">
                Enviar Mensaje
              </button>
            </form>
          </div>

          <div className="contact-info-section">
            <div className="contact-card">
              <h3>Información de Contacto</h3>
              
              <div className="contact-item">
                <span className="icon">📧</span>
                <div>
                  <strong>Email</strong>
                  <p>contacto@joselmy.com</p>
                </div>
              </div>

              <div className="contact-item">
                <span className="icon">🌐</span>
                <div>
                  <strong>Sitio Web</strong>
                  <p>www.joselmy.com</p>
                </div>
              </div>

              <div className="contact-item">
                <span className="icon">📱</span>
                <div>
                  <strong>GitHub</strong>
                  <p>github.com/joselmy</p>
                </div>
              </div>

              <div className="contact-item">
                <span className="icon">💼</span>
                <div>
                  <strong>LinkedIn</strong>
                  <p>linkedin.com/in/joselmy</p>
                </div>
              </div>
            </div>

            <div className="availability-card">
              <h3>Disponibilidad</h3>
              <p>
                Actualmente estoy disponible para nuevos proyectos. 
                Respondo a todos los mensajes en un plazo de 24-48 horas.
              </p>
              
              <div className="response-time">
                <span className="status-indicator"></span>
                <span>Tiempo de respuesta: 1-2 días</span>
              </div>
            </div>

            <div className="services-card">
              <h3>Servicios</h3>
              <ul>
                <li>Desarrollo Web Frontend</li>
                <li>Aplicaciones React/Next.js</li>
                <li>Optimización de Rendimiento</li>
                <li>Consultoría Técnica</li>
                <li>Mantenimiento de Código</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}