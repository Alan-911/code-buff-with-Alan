'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function Footer() {
  const pathname = usePathname()

  if (pathname === '/live') return null

  return (
    <footer className="w-full">
      <div className="container mx-auto flex flex-col gap-4 py-8 px-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-2">
              <Image
                src="/logo-icon.png"
                alt="AlanCode"
                width={24}
                height={24}
                className="rounded-sm"
              />
              <span className="text-lg tracking-widest font-serif text-white">
                alancode
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              AI coding agent in your terminal
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Links</h3>
            <nav className="flex flex-col space-y-2">
              <Link
                href="https://github.com/Alan-911/code-buff-with-Alan"
                target="_blank"
                className="text-sm text-muted-foreground hover:text-primary"
              >
                GitHub
              </Link>
            </nav>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Legal</h3>
            <nav className="flex flex-col space-y-2">
              <Link
                href="https://codebuff.com/privacy-policy"
                className="text-sm text-muted-foreground hover:text-primary"
              >
                Privacy Policy
              </Link>
              <Link
                href="https://codebuff.com/terms-of-service"
                className="text-sm text-muted-foreground hover:text-primary"
              >
                Terms of Service
              </Link>
              <span className="text-xs text-muted-foreground mt-1">
                © {new Date().getFullYear()} AlanCode
              </span>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  )
}
