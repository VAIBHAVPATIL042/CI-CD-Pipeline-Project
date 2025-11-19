import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Zap, 
  Shield, 
  Rocket, 
  ArrowRight,
  BarChart,
  GitBranch,
  Code,
  Settings
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const features = [
    {
      icon: GitBranch,
      title: 'CI/CD Pipeline Intelligence',
      description: 'AI-powered classification of DevOps code into build, test, deploy, security, and monitoring stages.',
      color: 'text-blue-600',
      gradient: 'from-blue-50 to-indigo-50'
    },
    {
      icon: Zap,
      title: 'Instant Classification',
      description: 'Classify pipeline code snippets in milliseconds with our optimized ML models.',
      color: 'text-amber-600',
      gradient: 'from-amber-50 to-yellow-50'
    },
    {
      icon: Shield,
      title: 'Security-First DevOps',
      description: 'Identify security scanning, vulnerability checks, and compliance validation steps.',
      color: 'text-emerald-600',
      gradient: 'from-emerald-50 to-green-50'
    },
    {
      icon: Code,
      title: 'Multi-Platform Support',
      description: 'Supports Docker, Kubernetes, Jenkins, GitHub Actions, Azure DevOps, and more.',
      color: 'text-purple-600',
      gradient: 'from-purple-50 to-violet-50'
    },
    {
      icon: BarChart,
      title: 'Pipeline Analytics',
      description: 'Track prediction accuracy and analyze your CI/CD pipeline patterns and trends.',
      color: 'text-rose-600',
      gradient: 'from-rose-50 to-pink-50'
    },
    {
      icon: Settings,
      title: 'DevOps Ready',
      description: 'Built for DevOps teams with API integration and automated pipeline optimization.',
      color: 'text-indigo-600',
      gradient: 'from-indigo-50 to-blue-50'
    },
  ];

  const stats = [
    { number: '95%', label: 'Classification Accuracy', color: 'text-blue-600' },
    { number: '8', label: 'Pipeline Categories', color: 'text-purple-600' },
    { number: '<50ms', label: 'Prediction Time', color: 'text-emerald-600' },
    { number: '100+', label: 'DevOps Patterns', color: 'text-rose-600' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 relative overflow-hidden">
      {/* Clean Background Pattern */}
      <div className="absolute inset-0 bg-pattern opacity-30"></div>

      <div className="relative z-10 pt-20">
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="max-w-4xl mx-auto"
          >
            <motion.div
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-full px-6 py-2 mb-8"
              whileHover={{ scale: 1.05 }}
            >
              <Rocket className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">AI-Powered DevOps Intelligence</span>
            </motion.div>

            <motion.h1
              className="text-5xl md:text-7xl font-bold mb-6 gradient-text"
              animate={{
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
              }}
            >
              Predict CI/CD Pipelines
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="text-xl md:text-2xl text-slate-600 mb-12 leading-relaxed"
            >
              Transform your DevOps workflow with intelligent CI/CD pipeline classification.
              <br />
              <span className="gradient-text font-semibold">Build • Test • Deploy • Secure • Monitor</span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Button
                onClick={() => navigate(user ? '/predict' : '/login')}
                className="btn-primary group px-8 py-4 text-lg"
              >
                {user ? 'Start Predicting' : 'Get Started'}
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              {!user && (
                <Button
                  onClick={() => navigate('/signup')}
                  className="btn-outline px-8 py-4 text-lg"
                >
                  Create Account
                </Button>
              )}
            </motion.div>

            {/* Stats Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.8 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16"
            >
              {stats.map((stat) => (
                <motion.div
                  key={stat.label}
                  whileHover={{ scale: 1.05 }}
                  className="text-center"
                >
                  <div className={`text-3xl md:text-4xl font-bold mb-2 ${stat.color}`}>
                    {stat.number}
                  </div>
                  <div className="text-slate-600 text-sm font-medium">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="container mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900">
              Powerful Features for Modern DevOps
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Advanced machine learning algorithms trained on thousands of CI/CD pipeline configurations
              to provide accurate, instant classification of your DevOps code.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="feature-card group"
              >
                <motion.div
                  className={`inline-flex p-4 rounded-2xl bg-gradient-to-r ${feature.gradient} mb-4 group-hover:scale-110 transition-transform duration-300`}
                  whileHover={{ rotate: 5 }}
                  transition={{ duration: 0.3 }}
                >
                  <feature.icon className={`w-8 h-8 ${feature.color}`} />
                </motion.div>
                <h3 className="text-xl font-semibold mb-3 text-slate-900">
                  {feature.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="relative"
          >
            <Card className="card max-w-4xl mx-auto text-center p-8 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
              <CardHeader>
                <motion.h2
                  className="text-3xl md:text-4xl font-bold mb-6 text-slate-900"
                  animate={{
                    textShadow: [
                      "0 0 0px rgba(59, 130, 246, 0.5)",
                      "0 0 10px rgba(59, 130, 246, 0.8)",
                      "0 0 0px rgba(59, 130, 246, 0.5)"
                    ],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                >
                  Ready to Revolutionize Your DevOps?
                </motion.h2>
                <CardDescription className="text-xl text-slate-600 mb-8">
                  Join thousands of developers who trust our AI-powered CI/CD pipeline intelligence
                  to streamline their development workflow and enhance security.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button
                    onClick={() => navigate(user ? '/predict' : '/signup')}
                    className="btn-primary px-8 py-4 text-lg"
                  >
                    {user ? 'Start Classifying Now' : 'Get Started Free'}
                  </Button>
                  <Button
                    onClick={() => navigate('/about')}
                    className="btn-secondary px-8 py-4 text-lg"
                  >
                    Learn More
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </section>
      </div>
    </div>
  );
};

export default Home;