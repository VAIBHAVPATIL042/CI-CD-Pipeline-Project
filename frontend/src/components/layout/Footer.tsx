import { Link } from 'react-router-dom';
import { Github, Linkedin, Instagram, Mail, Code2, Heart } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { 
      name: 'GitHub', 
      icon: Github, 
      url: 'https://github.com/VAIBHAVPATIL042',
      color: 'hover:text-gray-900'
    },
    { 
      name: 'LinkedIn', 
      icon: Linkedin, 
      url: 'https://www.linkedin.com/in/vaibhav-patil-1b4871257',
      color: 'hover:text-blue-600'
    },
    { 
      name: 'Instagram', 
      icon: Instagram, 
      url: 'https://www.instagram.com/vaibhav_.043/',
      color: 'hover:text-pink-600'
    },
    { 
      name: 'Email', 
      icon: Mail, 
      url: 'mailto:vaibhavpatil5411@gmail.com',
      color: 'hover:text-purple-600'
    }
  ];

  const footerLinks = {
    product: [
      { name: 'Features', path: '/about' },
      { name: 'Predictions', path: '/prediction' },
      { name: 'History', path: '/history' },
      { name: 'Documentation', path: '/about' }
    ],
    company: [
      { name: 'About Us', path: '/about' },
      { name: 'Contact', path: '/' },
      { name: 'Privacy Policy', path: '/' },
      { name: 'Terms of Service', path: '/' }
    ],
    resources: [
      { name: 'API Documentation', path: '/' },
      { name: 'Tutorials', path: '/about' },
      { name: 'Support', path: '/' },
      { name: 'Status', path: '/' }
    ]
  };

  return (
    <footer className="bg-gradient-to-b from-gray-800 to-gray-900 border-t border-gray-700 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg">
                <Code2 className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                CI/CD Classifier
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Intelligent AI-powered pipeline classification for modern DevOps teams. 
              Streamline your workflow with automated analysis and insights.
            </p>
            {/* Social Links */}
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-2 bg-gray-800 rounded-lg border border-gray-700 text-gray-400 ${social.color} transition-all duration-300 hover:scale-110 hover:shadow-md hover:border-gray-600`}
                  aria-label={social.name}
                >
                  <social.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">Product</h3>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-cyan-400 transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-cyan-400 transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">Resources</h3>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-cyan-400 transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 pt-8">
          <div className="flex flex-col items-center justify-center space-y-4">
            {/* Made with Love - Prominent */}
            <div className="flex items-center space-x-2 text-gray-300 text-base font-medium">
              <span>Crafted with</span>
              <Heart className="h-5 w-5 text-red-500 fill-current animate-pulse" />
              <span>by</span>
              <span className="font-semibold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Vaibhav Patil
              </span>
              <span className="text-gray-400">| DevOps Enthusiast</span>
            </div>

            {/* Copyright */}
            <div className="text-gray-500 text-sm">
              © {currentYear} CI/CD Classifier. All rights reserved.
            </div>
          </div>
        </div>

        {/* Extra Info */}
        <div className="mt-6 pt-6 border-t border-gray-700">
          <p className="text-center text-xs text-gray-500">
            This platform uses advanced machine learning algorithms to classify and analyze CI/CD pipeline components. 
            By using this service, you agree to our data processing practices.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
