import { motion } from 'framer-motion';
import { 
  GitBranch, 
  Code, 
  Settings, 
  Shield, 
  BarChart, 
  Zap,
  Brain,
  Users,
  Target,
  Rocket
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

const About = () => {
  const features = [
    {
      icon: GitBranch,
      title: 'CI/CD Pipeline Classification',
      description: 'Automatically classify DevOps pipeline code into 8 categories: build, test, deploy, security, quality, infrastructure, monitoring, and notification.',
      color: 'text-cyan-400'
    },
    {
      icon: Brain,
      title: 'Machine Learning Powered',
      description: 'Built with scikit-learn and TF-IDF vectorization, trained on 80+ real-world DevOps pipeline examples.',
      color: 'text-purple-400'
    },
    {
      icon: Zap,
      title: 'High Performance',
      description: 'Sub-50ms prediction times with 95% accuracy across all pipeline categories.',
      color: 'text-cyan-400'
    },
    {
      icon: Shield,
      title: 'Security Focus',
      description: 'Identify security scanning tools like Trivy, Snyk, Bandit, and compliance validation steps.',
      color: 'text-green-400'
    },
    {
      icon: Code,
      title: 'Multi-Platform Support',
      description: 'Supports Docker, Kubernetes, Jenkins, GitHub Actions, Azure DevOps, AWS, GCP, Terraform, and more.',
      color: 'text-blue-400'
    },
    {
      icon: BarChart,
      title: 'Analytics Dashboard',
      description: 'Track prediction history, analyze pipeline patterns, and get insights into your DevOps workflows.',
      color: 'text-pink-400'
    }
  ];

  const techStack = [
    { name: 'Frontend', tech: 'React + TypeScript + Tailwind CSS' },
    { name: 'Backend', tech: 'FastAPI + Python' },
    { name: 'ML Model', tech: 'Scikit-learn + TF-IDF Vectorizer' },
    { name: 'Database', tech: 'MongoDB Atlas' },
    { name: 'Authentication', tech: 'JWT + bcrypt' },
    { name: 'Deployment', tech: 'Docker + Cloud Ready' }
  ];

  const categories = [
    { name: 'Build', description: 'Docker build, npm/yarn install, Maven/Gradle compile', icon: Settings },
    { name: 'Test', description: 'Unit tests, integration tests, coverage reports', icon: Target },
    { name: 'Deploy', description: 'Kubernetes, Docker push, cloud deployments', icon: Rocket },
    { name: 'Security', description: 'Vulnerability scans, security audits, compliance', icon: Shield },
    { name: 'Quality', description: 'Code linting, formatting, static analysis', icon: BarChart },
    { name: 'Infrastructure', description: 'Terraform, CloudFormation, provisioning', icon: Code },
    { name: 'Monitoring', description: 'Prometheus, Grafana, observability setup', icon: BarChart },
    { name: 'Notification', description: 'Slack, Teams, email alerts, webhooks', icon: Users }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            About CI/CD Pipeline Predictor
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
            An AI-powered tool designed for DevOps engineers to automatically classify and understand 
            CI/CD pipeline code snippets, helping streamline development workflows and improve automation.
          </p>
        </motion.div>

        {/* Mission Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="mb-16"
        >
          <Card className="bg-white shadow-xl border border-gray-200">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-center text-blue-600">
                Our Mission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg text-gray-700 text-center leading-relaxed">
                To empower DevOps teams with intelligent automation tools that understand and classify 
                pipeline components, making CI/CD processes more efficient, secure, and maintainable. 
                Our AI model helps developers quickly identify what each part of their pipeline does, 
                enabling better organization, documentation, and optimization of DevOps workflows.
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-center mb-12 text-purple-600">
            Key Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index, duration: 0.6 }}
              >
                <Card className="bg-white shadow-lg border border-gray-200 h-full hover:shadow-xl transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <feature.icon className="h-8 w-8 text-blue-600" />
                      <CardTitle className="text-xl text-gray-800">{feature.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Pipeline Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-center mb-12 text-green-600">
            Pipeline Categories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * index, duration: 0.6 }}
              >
                <Card className="bg-white shadow-lg border border-gray-200 text-center hover:border-blue-400 hover:shadow-xl transition-all duration-300">
                  <CardHeader>
                    <category.icon className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                    <CardTitle className="text-lg text-gray-800">{category.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">{category.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Project Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="text-center"
        >
          <Card className="bg-white shadow-xl border border-gray-200 max-w-4xl mx-auto">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-purple-600">
                Project Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                <div>
                  <div className="text-3xl font-bold text-blue-600">95%</div>
                  <div className="text-gray-600">Model Accuracy</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-purple-600">8</div>
                  <div className="text-gray-600">Categories</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-green-600">80+</div>
                  <div className="text-gray-600">Training Samples</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-pink-600">&lt;50ms</div>
                  <div className="text-gray-600">Response Time</div>
                </div>
              </div>
              <div className="mt-8 text-gray-700">
                <p className="mb-4">
                  This project was created to demonstrate the power of AI in DevOps automation. 
                  It showcases modern web development practices, machine learning integration, 
                  and user-centric design.
                </p>
                <p>
                  Built with love for the DevOps community to make pipeline management more intelligent and efficient.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default About;