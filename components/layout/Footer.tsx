import Link from "next/link"
import { DEFAULT_SITE_LOGO } from "@/lib/site-brand"

interface FooterProps {
  contactEmail?: string
  logoUrl?: string
}

export default function Footer({
  contactEmail = "liorgur@gri.org.il",
  logoUrl = DEFAULT_SITE_LOGO,
}: FooterProps) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t bg-secondary">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div>
            <div className="flex items-center gap-4 mb-3">
              <img 
                src="/Shamir.png" 
                alt="Shamir Research Institute Logo" 
                className="h-12 w-auto object-contain"
              />
              <div>
                <div className="flex items-center space-x-3">
                  <img 
                    src={logoUrl} 
                    alt="Plant Pathology Lab Logo" 
                    className="h-10 w-10 object-contain"
                  />
                  <h3 className="font-semibold">Plant Pathology Lab</h3>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Shamir Research Institute
                  <br />
                  A Leading Multi Research Institute in the North
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/news"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  News & Events
                </Link>
              </li>
              <li>
                <Link
                  href="/publications"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Publications
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/join"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Join Our Team
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Contact</h3>
            <address className="text-sm text-muted-foreground not-italic">
              <p>
                <a
                  href="https://www.google.com/maps?ll=32.989498,35.695976&z=15&t=m&hl=en&gl=IL&mapclient=embed&cid=15976964730957935244"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  Shamir Research Institute
                  <br />
                  Katzrin, Golan heights, Israel
                </a>
              </p>
              <p className="mt-2">
                <a
                  href={`mailto:${contactEmail}`}
                  className="hover:text-primary transition-colors"
                >
                  {contactEmail}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t text-center text-sm text-muted-foreground">
          <p>
            &copy; {currentYear} Plant Pathology Lab, Shamir Research Institute. All
            rights reserved.
          </p>
          <p className="mt-1">
            Drone photos credit:{" "}
            <a
              href="https://www.pexels.com/@samir-smier-314916757/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
            >
              Samir Smier (Pexels)
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
