import { Metadata } from 'next';
import './400.css'

export const metadata: Metadata = {
  title: 'Error',
}

export default function Custom404() {
  return (
    <div className="ErrorDiv">
      <h1>404 - Page Not Found. jjj</h1>
    </div>
  )
}