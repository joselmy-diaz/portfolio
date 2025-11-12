import { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'Blog Joselmy',
  description: "Blog de Joselmy Díaz",
  icons: "/favicon.png"
}


export default async function Page() {
  return (
    <ul>
      <li>Blog page under construction...</li>
    </ul>
  )
}