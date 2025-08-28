import Link from 'next/link'
import { Button } from '../components/ui/button'
import { FileText, Shield, Share2, Folder } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-6">
            Your Documents, 
            <span className="text-primary"> Organized & Secure</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Upload, organize, and share your documents with ease. 
            Keep everything in one place with military-grade security.
          </p>
          <div className="space-x-4">
            <Link href="/signup">
              <Button size="lg">Get Started Free</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">Sign In</Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Upload Anything</h3>
            <p className="text-muted-foreground">
              Support for PDF, DOCX, XLSX, and images up to 16MB
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Folder className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Stay Organized</h3>
            <p className="text-muted-foreground">
              Create folders and organize your documents your way
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Share2 className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Share Securely</h3>
            <p className="text-muted-foreground">
              Generate public links for easy sharing with anyone
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Always Secure</h3>
            <p className="text-muted-foreground">
              Your documents are protected with enterprise-grade security
            </p>
          </div>
        </div>

        <div className="text-center">
          <div className="inline-flex items-center space-x-2 text-sm text-muted-foreground mb-4">
            <span>Trusted by thousands of users worldwide</span>
          </div>
        </div>
      </div>
    </div>
  )
}