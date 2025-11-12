import type { MDXComponents } from 'mdx/types'
import CardImg from '@/components/card/cardImg'

// Este archivo permite personalizar los componentes MDX utilizados en tu aplicación
// Puedes personalizar cualquier elemento HTML o usar componentes personalizados



export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    // Personaliza elementos HTML básicos
    h1: ({ children }) => (
      <h1>
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2>
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 >
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p>
        {children}
      </p>
    ),
    code: ({ children }) => (
      <code style={{
        padding: '0.25rem 0.5rem',
        borderRadius: '0.25rem',
        fontSize: '0.875rem',
        fontFamily: 'monospace'
      }}>
        {children}
      </code>
    ),
    pre: ({ children }) => (
      <pre style={{
        backgroundColor: '#1f2937',
        color: '#f9fafb',
        padding: '1rem',
        borderRadius: '0.5rem',
        overflow: 'auto',
        marginBottom: '1rem'
      }}>
        {children}
      </pre>
    ),
    blockquote: ({ children }) => (
      <blockquote style={{
        borderLeft: '4px solid #3b82f6',
        paddingLeft: '1rem',
        margin: '1rem 0',
        fontStyle: 'italic',
        color: '#6b7280'
      }}>
        {children}
      </blockquote>
    ),
    ul: ({ children }) => (
      <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li style={{ marginBottom: '0.25rem' }}>
        {children}
      </li>
    ),
    a: ({ children, href }) => (
      <a 
        href={href}
        style={{
          color: '#3b82f6',
          textDecoration: 'underline',
        }}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    ),
    table: ({ children }) => (
      <div style={{ overflowX: 'auto', margin: '2rem 0' }}>
        <table> hola ------------
          {children}
        </table>
      </div>
    ),
    th: ({ children }) => (
      <th style={{
        backgroundColor: 'var(--background-color-03)',
        color: 'var(--dt-blue)',
        padding: '1rem 0.75rem',
        textAlign: 'left',
        border: '1px solid var(--neutral-04)',
        fontWeight: 'bold',
        fontSize: '0.95rem'
      }}> {children}
      </th>
    ),
    td: ({ children }) => (
      <td style={{
        padding: '0.75rem',
        border: '1px solid var(--neutral-05)',
        backgroundColor: 'var(--background-color-02)',
        color: 'var(--neutral-01)',
        fontSize: '0.9rem'
      }}>
        {children}
      </td>
    ),
    hr: () => (
      <hr style={{
        border: 'none',
        height: '2px',
        margin: '2rem 0',
        borderRadius: '1px'
      }} />
    ),
    strong: ({ children }) => (
      <strong style={{ color: '#fbbf24', fontWeight: 'bold' }}>
        {children}
      </strong>
    ),
    em: ({ children }) => (
      <em style={{ color: '#f59e0b', fontStyle: 'italic' }}>
        {children}
      </em>
    ),
    // Componente personalizado para imágenes
    img: ({ src, alt, title }: { src?: string; alt?: string; title?: string }) => {
      if (!src) return null;
      return (<CardImg img={src} title={title} description={alt} />);
    },
    // Agregar componentes personalizados aquí si los necesitas
    ...components,
  }
}