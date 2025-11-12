import createMDX from '@next/mdx'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuración moderna para Next.js 15
  
  // Compilador optimizado
  compiler: {
    styledComponents: true,
    removeConsole: process.env.NODE_ENV === 'production',
  },
  
  // Configuración de imágenes
  images: {
    formats: ['image/webp', 'image/avif'],
    unoptimized: true, // Para exportación estática
  },
  
  // Configuración de exportación
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  output: 'export',
  trailingSlash: true,
  
  // Optimizaciones
  compress: true,
  poweredByHeader: false,
}

// Configuración MDX
const withMDX = createMDX({
  // Agregar plugins de markdown si necesitas
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
})

// Exportar la configuración con MDX
export default withMDX(nextConfig)
