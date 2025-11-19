import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, 
  Zap, 
  Shield, 
  Rocket, 
  ArrowRight,
  Sparkles,
  Database,
  BarChart,
  GitBranch,
  Code,
  Settings
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const features = [
    {
      icon: GitBranch,
      title: 'CICD Pipeline Intelligence',
      description: 'AI-powered classification of DevOps code into build, test, deploy, security, and monitoring stages.',
      color: 'text-cyan-400',
      gradient: 'from-cyan-400/20 to-blue-500/20'
    },
    {
      icon: Zap,
      title: 'Instant Classification',
      description: 'Classify pipeline code snippets in milliseconds with our optimized ML models.',
      color: 'text-yellow-400',
      gradient: 'from-yellow-400/20 to-orange-500/20'
    },
    {
      icon: Shield,
      title: 'Security-First DevOps',
      description: 'Identify security scanning, vulnerability checks, and compliance validation steps.',
      color: 'text-green-400',
      gradient: 'from-green-400/20 to-emerald-500/20'
    },
    {
      icon: Code,
      title: 'Multi-Platform Support',
      description: 'Supports Docker, Kubernetes, Jenkins, GitHub Actions, Azure DevOps, and more.',
      color: 'text-purple-400',
      gradient: 'from-purple-400/20 to-violet-500/20'
    },
    {
      icon: BarChart,
      title: 'Pipeline Analytics',
      description: 'Track prediction accuracy and analyze your CICD pipeline patterns and trends.',
      color: 'text-pink-400',
      gradient: 'from-pink-400/20 to-rose-500/20'
    },
    {
      icon: Settings,
      title: 'DevOps Ready',
      description: 'Built for DevOps teams with API integration and automated pipeline optimization.',
      color: 'text-indigo-400',
      gradient: 'from-indigo-400/20 to-blue-600/20'
    },
  ];

  const stats = [
    { number: '95%', label: 'Classification Accuracy', color: 'text-cyan-400' },
    { number: '8', label: 'Pipeline Categories', color: 'text-purple-400' },
    { number: '<50ms', label: 'Prediction Time', color: 'text-green-400' },
    { number: '100+', label: 'DevOps Patterns', color: 'text-pink-400' },
  ];

  // Floating particles effect
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 6 + 2,
    duration: Math.random() * 10 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full bg-gradient-to-r from-cyan-400/30 to-purple-400/30 blur-sm"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
            }}
            animate={{
              y: [-20, 20, -20],
              x: [-10, 10, -10],
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay,
            }}
          />
        ))}
      </div>

      {/* Mouse Trail Effect */}
      <motion.div
        className="fixed w-96 h-96 rounded-full pointer-events-none z-0 mix-blend-screen"
        style={{
          background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)',
          left: mousePosition.x - 192,
          top: mousePosition.y - 192,
        }}
        animate={{
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
        }}
      />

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
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/30 rounded-full px-6 py-2 mb-8"
              whileHover={{ scale: 1.05 }}
            >
              <Sparkles className="h-5 w-5 text-cyan-400" />
              <span className="text-cyan-400 text-sm font-medium">Powered by Advanced AI</span>
            </motion.div>

            <motion.h1
              className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
              animate={{
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
              }}
            >
              Predict CICD Pipelines
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 1 }}
              className="text-xl md:text-2xl text-gray-300 mb-12 leading-relaxed"
            >
              Harness the power of AI to classify DevOps pipeline code into 
              <span className="text-neon-purple font-semibold"> build, test, deploy, security</span> and 
              <span className="text-neon-cyan font-semibold"> monitoring stages</span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              {user ? (
                <Button
                  variant="neon"
                  size="lg"
                  onClick={() => navigate('/prediction')}
                  className="group text-lg px-8 py-4"
                >
                  Start Predicting
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              ) : (
                <>
                  <Button
                    variant="neon"
                    size="lg"
                    onClick={() => navigate('/signup')}
                    className="group text-lg px-8 py-4"
                  >
                    Get Started Free
                    <Rocket className="ml-2 h-5 w-5 group-hover:translate-y-[-2px] transition-transform" />
                  </Button>
                  <Button
                    variant="neon-purple"
                    size="lg"
                    onClick={() => navigate('/login')}
                    className="text-lg px-8 py-4"
                  >
                    Login
                  </Button>
                </>
              )}
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.8 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  whileHover={{ scale: 1.1 }}
                  className="text-center"
                >
                  <div className={`text-3xl md:text-4xl font-bold ${stat.color} mb-2`}>
                    {stat.number}
                  </div>
                  <div className="text-gray-400 text-sm uppercase tracking-wider">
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
            transition={{ duration: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-neon">
              Powerful Features
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Experience cutting-edge AI technology with our comprehensive suite of features 
              designed for modern text classification needs
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
              >
                <Card className="h-full glass-card-hover group">
                  <CardHeader className="text-center">
                    <motion.div
                      className={`inline-flex p-4 rounded-2xl bg-gradient-to-r ${feature.gradient} mb-4 group-hover:scale-110 transition-transform duration-300`}
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.8 }}
                    >
                      <feature.icon className={`h-8 w-8 ${feature.color}`} />
                    </motion.div>
                    <CardTitle className="text-xl mb-2">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-gray-300 leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <Card className="glass-card border-cyan-500/30 bg-gradient-to-r from-cyan-500/5 to-purple-500/5">
              <CardContent className="text-center p-12">
                <motion.h3
                  className="text-3xl md:text-4xl font-bold mb-6 text-neon-purple"
                  animate={{
                    textShadow: [
                      '0 0 20px rgba(138, 43, 226, 0.5)',
                      '0 0 40px rgba(138, 43, 226, 0.8)',
                      '0 0 20px rgba(138, 43, 226, 0.5)',
                    ],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  Ready to Transform Your Text Analysis?
                </motion.h3>
                <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                  Join thousands of users who trust our AI-powered platform for their text classification needs
                </p>
                {!user && (
                  <Button
                    variant="neon-pink"
                    size="lg"
                    onClick={() => navigate('/signup')}
                    className="group text-lg px-12 py-4"
                  >
                    Start Your Journey
                    <Sparkles className="ml-2 h-5 w-5 group-hover:rotate-180 transition-transform duration-500" />
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </section>
      </div>
    </div>
  );
};

export default Home;