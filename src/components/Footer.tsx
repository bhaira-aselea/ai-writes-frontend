import { Link } from 'wouter';
import { Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-base font-bold text-foreground">AI Humanizer</span>
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="text-sm font-semibold mb-3 text-foreground">Products</h4>
            <ul className="space-y-2">
              <li><Link href="/"><span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">AI Humanizer</span></Link></li>
              <li><Link href="/ai-detector"><span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">AI Detector</span></Link></li>
              <li><Link href="/paraphraser"><span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">Paraphraser</span></Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-sm font-semibold mb-3 text-foreground">Resources</h4>
            <ul className="space-y-2">
              <li><Link href="/pricing"><span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">Pricing</span></Link></li>
              <li><span className="text-sm text-muted-foreground">FAQ</span></li>
              <li><span className="text-sm text-muted-foreground">Blog</span></li>
              <li><span className="text-sm text-muted-foreground">Affiliate</span></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold mb-3 text-foreground">Legal</h4>
            <ul className="space-y-2">
              <li><span className="text-sm text-muted-foreground">Privacy Policy</span></li>
              <li><span className="text-sm text-muted-foreground">Terms of Service</span></li>
              <li><span className="text-sm text-muted-foreground">Ethics</span></li>
              <li><span className="text-sm text-muted-foreground">Contact us</span></li>
            </ul>
          </div>

          {/* Mini Tools */}
          <div>
            <h4 className="text-sm font-semibold mb-3 text-foreground">Mini Tools</h4>
            <ul className="space-y-2">
              <li><span className="text-sm text-muted-foreground">IP Checker</span></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} AI Humanizer
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground hover:text-foreground cursor-pointer">Privacy Policy</span>
            <span className="text-xs text-muted-foreground hover:text-foreground cursor-pointer">Terms of Use</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
