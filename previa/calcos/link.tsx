import type { AnchorHTMLAttributes } from 'react'
import { paraHash } from './navigation'
export default function Link({ href, ...r }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) { return <a href={paraHash(href)} {...r} /> }
