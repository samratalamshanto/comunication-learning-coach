import Coach from '@/components/coach';
export function generateStaticParams(){return ['lessons','practice','communication','listening','vocabulary','transitions','progress','recommendations','saved','settings'].map(section=>({section}))}
export default async function Page({params}:{params:Promise<{section:string}>}){return <Coach initial={(await params).section}/>}
