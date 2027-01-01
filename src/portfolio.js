import saarathiLogo from "./assets/images/saarathi-academy.png";
import nspLogo from "./assets/images/nsp-partners.png";
import allyLogo from "./assets/images/Ally Logo.png";
import turingLogo from "./assets/images/turing-logo.svg";
import codeHimalayaLogo from "./assets/images/Code-Himalaya logo.png";
import vidhyproLogo from "./assets/images/vidhy pro.jpg";
import upworkLogo from "./assets/images/upwork.png";
import techHimalayaLogo from "./assets/images/techhimalaya.png";
import newSummitLogo from "./assets/images/new_summit_logo.jpg";
import arnikoLogo from "./assets/images/arniko.jpg";

import allyDashboard from "./assets/images/ally dashboard.png";
import autoquoteImg from "./assets/images/autoquote.png";
import providhyImg from "./assets/images/providhy.png";
import dblegalImg from "./assets/images/DBLegal.png";
import nepalSportsImg from "./assets/images/nepal_sports.png";

import mlsaCert from "./assets/images/microsoft_student_ambassador.jpg";
import awsCert from "./assets/images/aws_awsome.png";
import msCert from "./assets/images/ms.png";
import apisecCert from "./assets/images/aip_sec.png";
import gatewayCert from "./assets/images/gateway_best_pracitces.png";
import hackerrankCert from "./assets/images/HackerRank_PythonBasic.png";
import pythonBeyondCert from "./assets/images/Python Beyond Basics_page.jpg";
import pythonMasterCert from "./assets/images/Become a Python Master.jpg";

import landingPerson from "./assets/lottie/landingPerson.json";
import codingPerson from "./assets/lottie/codingPerson.json";
import emailAnimation from "./assets/lottie/email.json";

export const NOTES_API_BASE = "https://notes.atitbimali.com.np/api";
export const NOTES_URL = "https://notes.atitbimali.com.np";
export const RESUME_URL = "/assets/Atit-Bimali-Resume.pdf";

export const splashScreen = {
  enabled: false
};

export const greeting = {
  username: "Atit Bimali",
  title: "Hi, I'm Atit",
  subtitle:
    "Software Engineer, DevSecOps Specialist, and AI Engineering Instructor. Building secure backend systems and production AI workflows while going deeper into Linux kernel internals and custom ML inference engines.",
  resumeLink: RESUME_URL,
  notesLink: NOTES_URL,
  animation: landingPerson,
  displayGreeting: true
};

export const socialMediaLinks = {
  github: "https://github.com/AtitBimali",
  linkedin: "https://www.linkedin.com/in/atit-b-b237b4179/",
  email: "atitbimali10@gmail.com",
  medium: "https://medium.com/@atitbimali10",
  stackoverflow: "https://stackoverflow.com/users/17767517/atit-bimali",
  twitter: "https://twitter.com/atit_tweets",
  instagram: "https://www.instagram.com/atit_at_it/",
  facebook: "https://www.facebook.com/atit.bimali",
  display: true
};

export const currentFocus = {
  title: "What I'm Working On",
  items: [
    {
      title: "Linux Kernel Internals",
      description:
        "Learning in depth how the kernel works internally: boot process, process management, filesystems, device drivers, and networking.",
      tags: [
        "Boot Process",
        "Process Management",
        "Filesystems",
        "Device Drivers",
        "Networking"
      ],
      primaryLink: {
        label: "Read Notes",
        url: "https://notes.atitbimali.com.np/linux-kernel-internal"
      },
      repoUrl: "https://github.com/AtitBimali/linux-kernel-internal"
    },
    {
      title: "Custom ML Inference Engine",
      description:
        "Building my own machine learning inference engine to run a specific AI model on specific target hardware in a highly optimized way.",
      tags: [
        "Hardware Optimization",
        "Memory Layout",
        "Quantization",
        "Low-Overhead Runtime"
      ],
      primaryLink: {
        label: "Follow Updates",
        url: "#newsletter"
      },
      repoUrl: "https://github.com/AtitBimali"
    }
  ],
  display: true
};

export const skillsSection = {
  title: "What I Do",
  subtitle:
    "Full-stack software engineering, secure cloud infrastructure, and applied AI systems.",
  animation: codingPerson,
  skills: [
    "Build scalable backend services and microservices in Python (Django, FastAPI), Go (sqlc, Protobuf), and Node.js.",
    "Architect production AI workflows: RAG pipelines, vector stores, MCP tool servers, LangGraph agents, and evaluation suites.",
    "Automate CI/CD and cloud infrastructure across Azure, AWS, Cloudflare Workers, Docker, Kubernetes, Jenkins, and Argo CD.",
    "Enforce security and observability with OWASP standards, VAPT remediation, Burp Suite, SonarQube, Prometheus, and Grafana."
  ],
  skillGroups: [
    {
      step: "01",
      title: "Languages & Systems",
      role: "Foundation & Runtime",
      icon: "cpu",
      flowLabel: "Build",
      items: [
        "Python 3",
        "Go",
        "JavaScript",
        "TypeScript",
        "C / C++",
        "Linux / Bash",
        "Protobuf"
      ]
    },
    {
      step: "02",
      title: "AI & ML",
      role: "Models & Agents",
      icon: "brain",
      flowLabel: "Intelligence",
      items: [
        "RAG",
        "LangGraph",
        "MCP Servers",
        "RAGAS",
        "Azure AI Foundry",
        "Inference Optimization"
      ]
    },
    {
      step: "03",
      title: "Backend & Data",
      role: "APIs & Storage",
      icon: "database",
      flowLabel: "Serve",
      items: [
        "Django / DRF",
        "FastAPI",
        "Flask",
        "Next.js",
        "PostgreSQL",
        "sqlc",
        "Redis",
        "Celery",
        "MongoDB"
      ]
    },
    {
      step: "04",
      title: "Cloud, DevOps & Security",
      role: "Deploy & Harden",
      icon: "shield",
      flowLabel: "Ship & Secure",
      items: [
        "Azure",
        "AWS",
        "Cloudflare Workers",
        "Docker",
        "Kubernetes",
        "Jenkins",
        "Argo CD",
        "Prometheus",
        "Grafana",
        "OWASP"
      ]
    }
  ],
  display: true
};

export const educationInfo = {
  display: true,
  schools: [
    {
      schoolName: "Tribhuvan University",
      logo: newSummitLogo,
      subHeader: "BSc in Computer Science & Information Technology (BSc CSIT)",
      duration: "March 2021 - April 2025",
      desc: "New Summit College, Kathmandu, Nepal"
    },
    {
      schoolName: "Arniko College",
      logo: arnikoLogo,
      subHeader: "+2 Science",
      duration: "August 2018 - December 2020",
      desc: "Biratnagar, Morang"
    }
  ]
};

export const workExperiences = {
  display: true,
  experience: [
    {
      role: "AI Engineering & ML Instructor",
      company: "Saarathi Academy",
      companyUrl: "https://saarathiacademy.com.np/",
      companylogo: saarathiLogo,
      accent: "#EA580C",
      badge: "Part-time",
      date: "Dec 2026 - Present",
      location: "Kathmandu, Nepal",
      descBullets: [
        "Delivering an intensive 12-week curriculum (TR-10) covering Python, classical ML, deep learning, NLP, and transformer architectures.",
        "Teaching production RAG pipelines, vector stores, and evaluation with RAGAS alongside MCP tool servers, Mem0 memory, and LangGraph workflows.",
        "Conducting line-by-line code reviews, OWASP prompt-injection defense training, and Dockerized FastAPI deployment with observability tracing."
      ]
    },
    {
      role: "Software Engineer",
      company: "N&S Partners",
      companyUrl: "https://www.nsp-inc.com/",
      companylogo: nspLogo,
      accent: "#1E3A5F",
      badge: "Remote",
      date: "May 2026 - Oct 2026",
      location: "Tokyo, Japan",
      descBullets: [
        "Architected and maintained backend services for Vsai.com, a high-traffic platform connecting fans with VTubers.",
        "Engineered microservices using Go, PostgreSQL, sqlc, and Protocol Buffers (Protobuf) APIs.",
        "Automated deployments on eApps and Cloudflare Workers with Japanese payment gateways, centralized logging, and real-time dashboards."
      ]
    },
    {
      role: "Founding Engineer",
      company: "Ally Solutions",
      companyUrl: "https://www.allysolutions.ai/",
      companylogo: allyLogo,
      logoFit: "cover",
      accent: "#4F46E5",
      badge: "Remote",
      date: "Jan 2025 - Apr 2026",
      location: "Boca Raton, FL, USA",
      descBullets: [
        "Architected full-stack AI-driven applications using Python, Next.js, and modern reactive frameworks.",
        "Integrated real-time voice and chat pipelines using Azure Communication Services and Amazon Connect connected to enterprise CRM, booking, and ticketing systems.",
        "Managed Microsoft Azure cloud infrastructure and partnered with AI research teams to embed task automation into production."
      ]
    },
    {
      role: "LLM Trainer",
      company: "Turing",
      companyUrl: "https://www.turing.com/",
      companylogo: turingLogo,
      logoFit: "cover",
      accent: "#1E293B",
      badge: "Contract",
      date: "Sep 2025 - Nov 2025",
      location: "Remote",
      descBullets: [
        "Designed National Olympiad in Informatics (NOI) competitive programming benchmarks to evaluate LLM reasoning and code validity.",
        "Delivered structured evaluations in Google Colab covering problem analysis, complexity trade-offs, and comparative LLM benchmarking.",
        "Labeled and assessed LLM-generated code for open-source GitHub pull requests and issues covering algorithm optimization, security, and DevOps."
      ]
    },
    {
      role: "Software Engineer",
      company: "Code Himalaya",
      companyUrl: "https://codehimalaya.com/",
      companylogo: codeHimalayaLogo,
      accent: "#1D4ED8",
      date: "Dec 2024 - Mar 2025",
      location: "Lalitpur, Nepal",
      descBullets: [
        "Designed and integrated enterprise APIs for TrustAML, an AML/CFT compliance platform for banks and financial institutions.",
        "Managed secure on-premise banking deployments of Python and JavaScript applications.",
        "Resolved critical vulnerabilities uncovered during institutional VAPT audits and mentored junior engineers."
      ]
    },
    {
      role: "Python Developer & DevOps Engineer",
      company: "Vidhypro",
      companyUrl: "https://vidhypro.com/",
      companylogo: vidhyproLogo,
      logoFit: "cover",
      accent: "#15803D",
      date: "Sep 2022 - Dec 2024",
      location: "Lalitpur, Nepal",
      descBullets: [
        "Engineered a multi-tenant JWT-based RBAC system in Django REST Framework with IRD-compliant activity logging using Celery and Redis.",
        "Automated CI/CD pipelines across Linux VPS hosts with Jenkins, Docker, Nginx, Apache, and Git behind load balancers.",
        "Spearheaded ERP microservices transformation and enforced OWASP standards with Burp Suite and SonarQube, reducing security breaches by 50%.",
        "Deployed Prometheus, Grafana Cloud, and cAdvisor observability with real-time Slack webhooks."
      ]
    },
    {
      role: "Django & Flask Developer",
      company: "Supercomm IT",
      companylogo: upworkLogo,
      accent: "#0F766E",
      badge: "Contract",
      date: "Jan 2023 - May 2023",
      location: "Thailand (Remote)",
      descBullets: [
        "Migrated core backend codebase from Flask to Django, improving maintainability and scaling.",
        "Partnered with security and database teams to resolve critical race conditions and concurrency bugs.",
        "Implemented custom third-party API integrations to expand platform capabilities."
      ]
    },
    {
      role: "Remote Backend Developer",
      company: "Tech Himalayan",
      companyUrl: "https://techhimalaya.com/",
      companylogo: techHimalayaLogo,
      accent: "#0C2D57",
      badge: "Contract",
      date: "2022 - Jan 2023",
      location: "Chitwan, Nepal",
      descBullets: [
        "Designed low-latency RESTful APIs and optimized relational database models for a multi-sport platform.",
        "Maintained staging and production CI/CD pipelines and comprehensive test suites.",
        "Supported API integrations across React and Flutter frontend clients."
      ]
    },
    {
      role: "Freelance Web Developer",
      company: "Fiverr & Upwork",
      companylogo: upworkLogo,
      accent: "#15803D",
      date: "2021 - 2024",
      location: "Remote",
      descBullets: [
        "Engineered custom web applications, including AI-integrated HRMS and CRM tools, for global clients.",
        "Delivered end-to-end full-stack solutions and complex third-party API integrations."
      ]
    }
  ]
};

export const researchSection = {
  display: true,
  title: "Research",
  projectTitle:
    "Beyond Prompting: Evaluating Consequence-Aware AI in Enterprise Decision-Making",
  period: "October 2026 - Present",
  summary:
    "Independent research investigating whether adding an explicit consequence-evaluation stage into LLM workflows improves the quality, factual grounding, and reliability of AI-assisted enterprise decisions.",
  bullets: [
    "Designing controlled experiments measuring downstream consequence identification, decision quality, factual accuracy, and uncertainty handling.",
    "Building a research prototype using React, FastAPI, PostgreSQL, and Microsoft Azure AI Foundry.",
    "Developing structured scenario testing, experiment logging, and comparative evaluation metrics."
  ],
  tags: ["React", "FastAPI", "PostgreSQL", "Azure AI Foundry", "LLM Evaluation"]
};

export const bigProjects = {
  title: "My Projects",
  subtitle: "Selected software products, platforms, and open-source work.",
  projects: [
    {
      image: allyDashboard,
      projectName: "Ally Solutions Dashboard",
      projectDesc:
        "Voice and chat analytics dashboard for AI-powered customer interactions.",
      tags: ["Python", "Next.js", "Azure"],
      footerLink: [{name: "Visit Website", url: "https://allysolutions.ai/"}]
    },
    {
      image: autoquoteImg,
      imageFit: "contain",
      imageBg: "#f7f8fa",
      projectName: "AutoQuote",
      projectDesc:
        "AI-powered B2B sales proposal and quotation software with automated document creation, Google Drive context ingestion, embeddable quote widgets, and WhatsApp bot quotes.",
      tags: ["AI", "B2B SaaS", "Integrations"],
      footerLink: [
        {name: "Visit Website", url: "https://www.autoquote.digital/"}
      ]
    },
    {
      image: providhyImg,
      projectName: "Providhy ERP",
      projectDesc:
        "Multi-tenant business management ERP platform built on microservices.",
      tags: ["Django", "Docker", "PostgreSQL"],
      footerLink: [{name: "Visit Website", url: "https://providhy.com/"}]
    },
    {
      image: dblegalImg,
      projectName: "DBLegal CRM",
      projectDesc: "Customer relationship management system deployed on Azure.",
      tags: ["CRM", "Azure", "Web App"],
      footerLink: [
        {name: "Visit Website", url: "https://dblegalcrm.azurewebsites.net/"}
      ]
    },
    {
      image: nepalSportsImg,
      projectName: "Nepal Sports",
      projectDesc: "Multi-sport web and mobile backend platform.",
      tags: ["REST API", "CI/CD"],
      footerLink: [{name: "Visit Website", url: "https://nepalsportz.com/"}]
    },
    {
      projectName: "linux-kernel-internal",
      projectDesc:
        "Study notes on how the Linux kernel works internally: boot process, process management, filesystems, device drivers, and networking.",
      tags: ["Linux", "Kernel", "Markdown"],
      footerLink: [
        {
          name: "Read Notes",
          url: "https://notes.atitbimali.com.np/linux-kernel-internal"
        },
        {
          name: "GitHub",
          url: "https://github.com/AtitBimali/linux-kernel-internal"
        }
      ]
    }
  ],
  display: true
};

export const openSource = {
  title: "Open Source Projects",
  display: true
};

export const notesSection = {
  title: "Notes",
  display: true,
  fallbackRepos: [
    {
      name: "linux-kernel-internal",
      description:
        "Notes on how the Linux kernel works internally: boot process, process management, filesystems, device drivers, and networking.",
      notesUrl: "https://notes.atitbimali.com.np/linux-kernel-internal",
      githubUrl: "https://github.com/AtitBimali/linux-kernel-internal",
      markdownCount: 0,
      recentFiles: []
    }
  ]
};

export const achievementSection = {
  title: "Achievements & Certifications",
  subtitle: "Certifications, credentials, and recognition.",
  achievementsCards: [
    {
      title: "Microsoft Student Ambassador",
      subtitle:
        "Microsoft Learn AI Skills Challenge & Student Ambassador credential.",
      image: mlsaCert,
      imageAlt: "Microsoft Learn Student Ambassador certificate",
      footerLink: [
        {
          name: "View Certificate",
          url: "https://drive.google.com/file/d/1_0SWgj9gN1Ad6fMl2fcLG2dJ3P1ph8bv/view?usp=sharing"
        }
      ]
    },
    {
      title: "Azure Infrastructure as Code (IaC)",
      subtitle: "Managing infrastructure as code using Azure and DSC.",
      image: msCert,
      imageAlt: "Azure Infrastructure as Code achievement",
      footerLink: [
        {
          name: "View Achievement",
          url: "https://learn.microsoft.com/en-us/users/atitbimali-1360/achievements/ny9pt9hf"
        }
      ]
    },
    {
      title: "API Security Fundamentals",
      subtitle:
        "APISec University certification in API security and risk mitigation.",
      image: apisecCert,
      imageAlt: "APISec Fundamentals badge",
      footerLink: [
        {
          name: "View Badge",
          url: "https://www.credly.com/badges/8867e327-420c-4bd7-be5e-44c7b5a4ff1a/public_url"
        }
      ]
    },
    {
      title: "API Gateway Security Best Practices",
      subtitle: "Role and best practices of API gateways in API security.",
      image: gatewayCert,
      imageAlt: "API Gateway Security badge",
      footerLink: [
        {
          name: "View Badge",
          url: "https://www.credly.com/badges/ef560bd9-5c9d-4996-ad0b-3708c0ca1f02/public_url"
        }
      ]
    },
    {
      title: "AWS AWSome Day",
      subtitle:
        "Certificate for completing the AWS AWSome Day online conference.",
      image: awsCert,
      imageAlt: "AWS AWSome Day certificate",
      footerLink: [
        {
          name: "View Certificate",
          url: "https://drive.google.com/file/d/19sBf8XZ2tWJKwIUWF5GtEw_sjchhoEPQ/view"
        }
      ]
    },
    {
      title: "HackerRank Python Problem-Solving",
      subtitle: "Certification for problem solving using Python.",
      image: hackerrankCert,
      imageAlt: "HackerRank Python certificate",
      footerLink: [
        {
          name: "View Certificate",
          url: "https://drive.google.com/file/d/1NEACqvAM6N1xJinbYLXi6rrBzAJ8uHIX/view"
        }
      ]
    },
    {
      title: "Python Beyond Basics",
      subtitle:
        "Advanced Python concepts including object-oriented programming.",
      image: pythonBeyondCert,
      imageAlt: "Python Beyond Basics certificate",
      footerLink: [
        {
          name: "View Certificate",
          url: "https://drive.google.com/file/d/1gVJCOYq5JbQ3GVoMYiDcOJaDgcCEzTtY/view?usp=sharing"
        }
      ]
    },
    {
      title: "Python Master Certification",
      subtitle: "Completed Python 3 mastery certification from Programiz.",
      image: pythonMasterCert,
      imageAlt: "Python Master certificate",
      footerLink: [
        {
          name: "View Certificate",
          url: "https://drive.google.com/file/d/1cVMYbcWuPF6ueIjxhc8c-WihDmS7j6SJ/view"
        }
      ]
    }
  ],
  display: true
};

export const blogSection = {
  title: "Blogs",
  subtitle:
    "Writing about backend engineering, security, and developer tooling.",
  display: true
};

export const podcastSection = {
  title: "Podcast",
  subtitle: "A few shows and episodes I enjoy listening to.",
  podcast: [
    "https://open.spotify.com/embed/show/2q5GOLTmNGpHYmrrZ0Ik73?utm_source=generator&theme=0",
    "https://open.spotify.com/embed/episode/552E9TiZVFgJysG8mt207A?utm_source=generator"
  ],
  display: true
};

export const contactInfo = {
  title: "Get in Touch",
  subtitle: "Discuss a project, research collaboration, or just say hi.",
  location: "Lalitpur, Nepal",
  email: "atitbimali10@gmail.com",
  animation: emailAnimation
};
