import { Building2, Users, Zap, Shield } from "lucide-react";
import logo from '@/assets/logo.svg';


export function AuthHero() {
  return (
    <div className="space-y-8 text-center lg:text-left">
      <div className="space-y-4">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/20 rounded-2xl mb-2">
          <img src={logo} alt="Digital Asset Manager" className="h-20 w-20 dark:brightness-0 dark:invert" />
        </div>
        <h1 className="text-4xl lg:text-5xl font-semibold text-foreground">
          Digital Asset Manager
        </h1>
        <div>
          <p className="text-2xl text-muted-foreground max-w-sm mx-auto lg:mx-0">
            From creation to approval
          </p>
          <p className="text-2xl text-muted-foreground max-w-sm mx-auto lg:mx-0">
            Without the chaos
          </p>
        </div>

      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-lg mx-auto lg:mx-0">
        <div className="space-y-2 group">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl transition-colors group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50">
            <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="font-semibold text-foreground">Team Collaboration</h3>
          <p className="text-sm text-muted-foreground">
            Work together seamlessly with real-time comments and feedback.
          </p>
        </div>
        <div className="space-y-2 group">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl transition-colors group-hover:bg-green-200 dark:group-hover:bg-green-900/50">
            <Zap className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="font-semibold text-foreground">Fast Approval</h3>
          <p className="text-sm text-muted-foreground">
            Accelerate your approval process with smart workflow automation.
          </p>
        </div>
        <div className="space-y-2 group">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl transition-colors group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50">
            <Shield className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="font-semibold text-foreground">Version Control</h3>
          <p className="text-sm text-muted-foreground">
            Track every change with comprehensive version history.
          </p>
        </div>
        <div className="space-y-2 group">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl transition-colors group-hover:bg-orange-200 dark:group-hover:bg-orange-900/50">
            <Building2 className="h-6 w-6 text-orange-600 dark:text-orange-400" />
          </div>
          <h3 className="font-semibold text-foreground">Enterprise Ready</h3>
          <p className="text-sm text-muted-foreground">
            Scalable infrastructure designed for growing businesses.
          </p>
        </div>
      </div>
    </div>
  );
}
