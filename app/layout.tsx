import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'Fluent • Daily communication coach',description:'Build professional confidence, two minutes at a time.',manifest:'/manifest.webmanifest',icons:{icon:'/icon.svg',apple:'/icon-192.png'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
