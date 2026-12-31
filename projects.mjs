export const categories = {
  all: 'All projects',
  industry: 'Industry 4.0 & Digitalization',
  robotics: 'Robotics & Automation',
  ai: 'AI, IoT & Electronics',
  quality: 'Quality & Industrial Engineering',
  erp: 'ERP & Data Management',
  hse: 'HSE & Sustainability'
};

const cascoSite = {
  src: 'casco-site.webp', width: 1280, height: 853,
  alt: 'Exterior of the CASCO Automotive Tunisia site',
  caption: 'CASCO Automotive Tunisia',
  variants: ['casco-project-640.webp 640w', 'casco-site.webp 1280w']
};

const cascoDashboard = {
  src: 'casco-dashboard-preview.webp', width: 1280, height: 904,
  alt: 'Public illustration of the supplier quality inspection dashboard with operational data withheld',
  full: 'casco-quality-dashboard-public.png',
  caption: 'AI-assisted public illustration adapted from the Power BI dashboard. Chart proportions are illustrative. Operational figures and identifiers are withheld.'
};

const greenhouseTeam = {
  src: 'smart-greenhouse-team.webp', width: 1280, height: 960,
  alt: 'ESPRIT project team presenting the greenhouse monitoring prototype',
  caption: 'Academic project team and prototype presentation',
  variants: ['greenhouse-team-preview.webp 780w', 'smart-greenhouse-team.webp 1280w']
};

const scaraCad = {
  src: 'scara-mechanical-design.webp', width: 778, height: 583,
  alt: 'CAD rendering of the SCARA manipulator, showing the arm links, vertical guide and gripper',
  caption: 'Mechanical CAD model of the 4-DOF manipulator'
};

const leoAlert = {
  src: 'leo-pi-team-alert.webp', width: 1536, height: 1024,
  alt: 'LEO P&I and four illustrated engineering team characters in an alert scenario',
  caption: 'AI-assisted engineering team alert concept. Screen figures are illustrative.',
  variants: ['leo-project-720.webp 720w', 'leo-pi-team-alert.webp 1536w']
};

const aeroFlow = ['Particulate and gas sensors', 'PCB interfaces', 'Arduino processing', 'Air-quality readings'];
const environmentFlow = ['Environmental sensors', 'STM32', 'MQTT / Node-RED', 'Live dashboards'];
const materialFlow = ['WinDev tracking', 'Production alerts', 'MTTR / MTBF', 'Excel export'];
const erpScope = ['FI · Invoicing', 'MM · Materials', 'PP · Planning', 'PM / AM · Maintenance & assets'];
const hseScope = ['Machine risk assessment', 'Application of HSE standards'];

export const projects = [
  {
    id: 'digital-quality-control', slug: 'digital-quality-control', layout: 'lead',
    title: 'Digital Incoming Quality Control',
    domain: 'Industrial Digitalization', categories: ['industry', 'quality', 'erp'],
    status: 'Implemented · Engineering graduation project',
    context: 'CASCO Automotive Tunisia — 2025',
    description: 'Engineering final-year project: a Microsoft 365-based workflow to digitize incoming inspection, consolidate quality data and support supplier performance reporting.',
    cover: cascoDashboard,
    tools: ['Microsoft Forms', 'Power Automate', 'Excel', 'SharePoint', 'Power BI'],
    objectives: 'Standardize incoming inspections, centralize records and make supplier quality trends easier to review.',
    challenge: 'Inspection records were fragmented across manual documentation and reporting files. The work needed a traceable workflow from incoming checks to supplier follow-up.',
    solution: 'Separate the inspection form by component family, automate record capture and consolidate the resulting data into a reporting model.',
    architecture: ['Microsoft Forms', 'Power Automate', 'Excel / SharePoint', 'Power BI'],
    implementation: [
      'Digital inspection forms and automated workflows',
      'Structured data and centralized documentation',
      'Power BI reporting and supplier performance indicators',
      'User guidance and inspection traceability'
    ],
    contribution: 'Built inspection forms, automated data collection and created the Power BI reporting workflow.',
    results: 'Two digital inspection forms, automated data flows, a centralized documentation workflow, Power BI reporting and a supplier performance reporting framework.',
    lessons: 'Define decision criteria and common fields early so that inspection records can support consistent reporting.',
    gallery: [cascoDashboard, cascoSite]
  },
  {
    id: 'tech-harvest', slug: 'tech-harvest', layout: 'side',
    title: 'Tech Harvest Innovations — Smart Greenhouse IoT & AI',
    domain: 'IoT & AI', categories: ['ai', 'robotics', 'hse'],
    status: 'Academic prototype', context: 'ESPRIT — Jan – May 2024',
    description: 'Tech Harvest Innovations aims to improve crop management, disease detection and resource optimization through connected sensors, data analytics and machine learning. Built a greenhouse monitoring system combining environmental sensing, automated decision support and real-time visualization, from hardware integration to CNN model training.',
    excerpt: 'Built a greenhouse monitoring system combining environmental sensing, automated decision support and real-time visualization, from hardware integration to CNN model training.',
    cover: greenhouseTeam,
    tools: ['ESP32', 'MQTT', 'Node-RED', 'TensorFlow', 'CNN', 'Python', 'SolidWorks', 'Additive Manufacturing'],
    cardToolCount: 6,
    objectives: 'Track greenhouse conditions, support crop health decisions and explore irrigation, treatment and market insights.',
    challenge: 'Synchronize edge CNN inference with real-time sensor data while controlling latency and keeping monitoring available.',
    solution: 'Combine environmental sensing and MQTT telemetry with a separate image-analysis workflow and a dashboard for operational visibility.',
    architecture: ['ESP32 sensors', 'MQTT telemetry', 'Node-RED dashboard', 'CNN decision support'],
    implementation: [
      'ESP32 architecture with temperature, humidity and light sensors, MQTT and Node-RED dashboard',
      'Trained a TensorFlow CNN for image-based plant disease detection',
      'AI-assisted irrigation, treatment recommendations and market price forecasting',
      'SolidWorks CAD and additive manufacturing of sensor mounts and housing'
    ],
    contribution: 'Integrated ESP32 sensing and MQTT, built Node-RED dashboards, trained a TensorFlow CNN and designed sensor mounts.',
    results: 'Greenhouse monitoring prototype, trained image classification model, Node-RED live and historical screens, and CAD designs for sensor mounts and housing.',
    lessons: 'Telemetry and inference have different timing constraints. System design must account for both when selecting where processing runs.',
    gallery: [
      greenhouseTeam,
      {
        src: 'tech-harvest-innovations.webp', width: 1254, height: 1254,
        alt: 'Illustrated overview of the greenhouse monitoring and AI decision-support concept',
        caption: 'Illustrative project infographic'
      },
      {
        src: 'tech-harvest-nodered-live.webp', width: 1570, height: 516, wide: true,
        alt: 'Original Node-RED monitoring screen with sensor gauges, weather, thresholds and controls',
        caption: 'Live monitoring and control. The screenshot shows historical project readings, alert thresholds, and servo and LED controls.'
      },
      {
        src: 'tech-harvest-nodered-history.webp', width: 1866, height: 363, wide: true,
        alt: 'Original Node-RED dashboard with time-series charts and timestamped sensor readings',
        caption: 'Historical project readings shown in charts and a timestamped table.'
      }
    ]
  },
  {
    id: 'scara-project', slug: 'scara-manipulator', layout: 'side',
    title: 'AI-Based 4-DOF SCARA Manipulator for Educational Applications',
    domain: 'Robotics & AI', categories: ['robotics', 'ai'],
    status: 'Academic design and modeling', context: 'ESPRIT',
    description: 'Designed and developed a four-degree-of-freedom SCARA robot manipulator integrating artificial intelligence for educational applications, based on the SDCS concept. The objective was to demonstrate core principles of robotics, automation and intelligent control.',
    excerpt: 'Designed and developed a four-degree-of-freedom SCARA robot manipulator integrating artificial intelligence for educational applications, based on the SDCS concept.',
    cover: scaraCad,
    tools: ['SCARA', '4-DOF Robotics', 'Mechanical Design', 'Kinematics', 'Matrix Calculations', 'System Modeling', 'SDCS', 'Control Systems', 'Artificial Intelligence', 'Mechatronics'],
    cardToolCount: 6,
    objectives: 'Demonstrate manipulator modeling, automation and intelligent control through an educational SCARA design.',
    challenge: 'Connect the four-axis mechanical design with kinematics and control in a format that supports robotics education.',
    solution: 'Define mechanical geometry, develop matrix-based kinematic calculations, model the system and integrate the SDCS control concept.',
    architecture: ['Mechanical geometry', 'Kinematic model', 'SDCS control concept', 'Educational demonstration'],
    implementation: [
      'Mechanical architecture and four-degree-of-freedom manipulator design',
      'Kinematic analysis and matrix-based calculations',
      'Robotic system modeling and intelligent control based on the SDCS concept',
      'AI integration for an educational robotics and automation application'
    ],
    contribution: 'Designed the manipulator architecture, calculated its kinematics and modeled the SDCS-based control concept.',
    results: 'Mechanical CAD, kinematic analysis, system model and an intelligent control concept.',
    lessons: 'Geometry and joint definitions must be consistent across CAD, kinematic calculations and control models.',
    gallerySection: 'architecture',
    gallery: [
      scaraCad,
      {
        src: 'scara-project-infographic.webp', width: 1254, height: 1254,
        alt: 'Educational SCARA infographic showing system modeling, kinematic analysis and SDCS intelligent control',
        caption: 'Illustrative infographic of the educational concept'
      }
    ]
  },
  {
    id: 'aeroguardespr', slug: 'aeroguardespr', layout: 'compact',
    title: 'AeroGuardESPR — Air Quality Monitoring PCB',
    domain: 'PCB & Electronics', categories: ['ai', 'hse'],
    status: 'PCB design project', context: 'ESPRIT — Sep – Oct 2024',
    description: 'Custom PCB design for real-time air quality monitoring leveraging environmental sensors and electronic CAD tools.',
    diagram: { style: 'pcb', caption: 'Functional concept diagram', labels: ['Sensor inputs', 'PCB', 'Arduino'] },
    tools: ['Altium Designer', 'Arduino', 'PM2.5/PM10', 'NOx', 'CO2'],
    objectives: 'Design the electronic layout for PM2.5 and PM10 sensing, NOx and CO₂ inputs and Arduino-based signal processing.',
    challenge: 'Bring particulate and gas measurements into a common electronics design for real-time air-quality sensing.',
    solution: 'Identify the sensor interfaces, plan data acquisition and implement the PCB layout in Altium Designer.',
    architecture: aeroFlow,
    implementation: [
      'PCB design for real-time air quality sensing',
      'PM2.5/PM10 particulate sensors integration',
      'NOx & CO2 gas sensors',
      'Arduino data processing & Altium Designer layout'
    ],
    contribution: 'Designed the Altium PCB layout and planned particulate and gas sensor integration with Arduino data processing.',
    results: 'Custom PCB design and sensor integration plan for particulate and gas monitoring.',
    lessons: 'Interface and sensor requirements should drive layout decisions from the start.'
  },
  {
    id: 'leo-pi', slug: 'leo-pi', layout: 'compact',
    title: 'LEO P&I — AI-Powered Engineering Visual Identity',
    domain: 'AI & Industrial Communication', categories: ['ai'],
    status: 'Concept project', context: 'LEONI Mateur South — 2026',
    description: 'I developed an AI-assisted visual identity concept for the Production & Infrastructure department, combining automotive engineering, character design and visual storytelling to communicate industrial topics and represent engineering teams.',
    cover: leoAlert,
    tools: ['Generative AI', 'Visual Identity', 'Industrial Communication', 'Creative Design'],
    solution: [
      'Mascot concept and visual identity development',
      'AI-assisted graphic design and character storytelling',
      'Visual communication concepts for Production, FMEA, Industrial Engineering and Drawing teams'
    ],
    contribution: 'Mascot concept and visual identity development.',
    gallerySection: 'solution',
    gallery: [
      {
        src: 'leo-pi-mascot.webp', width: 1691, height: 2048,
        alt: 'Blue and silver LEO P&I robotic lion holding an automotive wiring harness',
        caption: 'Original mascot concept, created with AI assistance'
      },
      leoAlert
    ]
  },
  {
    id: 'environmental-monitoring', slug: 'environmental-monitoring', layout: 'compact',
    title: 'Smart Environmental Monitoring System',
    domain: 'IoT & Embedded', categories: ['industry', 'robotics', 'ai', 'hse'],
    status: 'Academic project', context: 'ESPRIT — 2025',
    description: 'Real-time IoT system for monitoring environmental parameters with intelligent water flow control and live dashboard visualization.',
    diagram: { style: 'flow', caption: 'Functional workflow', labels: environmentFlow },
    tools: ['STM32', 'MQTT', 'Node-RED', 'Servo Motors', 'Dashboard'],
    architecture: environmentFlow,
    implementation: [
      'IoT-based temperature, humidity & air quality monitoring',
      'STM32 integration with servo-controlled water flow',
      'Node-RED & MQTT data pipeline',
      'Web & mobile real-time dashboards'
    ],
    contribution: 'IoT-based temperature, humidity & air quality monitoring.'
  },
  {
    id: 'material-tracking', slug: 'material-tracking', layout: 'compact',
    title: 'Material Tracking & Management System',
    domain: 'Industrial Software', categories: ['industry', 'quality', 'erp'],
    status: 'Academic project', context: 'ESPRIT',
    description: 'Production material tracking system with real-time alerts, maintenance KPI calculations, and automated reporting.',
    diagram: { style: 'matrix', caption: 'Feature map', labels: materialFlow },
    tools: ['WinDev', 'Excel', 'MTTR', 'MTBF'],
    implementation: [
      'WinDev interface for material level tracking',
      'Real-time production alerts',
      'MTTR & MTBF KPI calculations',
      'Excel data export functionality'
    ],
    contribution: 'WinDev interface for material level tracking.'
  },
  {
    id: 'sap-s4hana', slug: 'sap-s4hana', layout: 'compact',
    title: 'SAP S/4HANA ERP Integration',
    domain: 'ERP', categories: ['industry', 'erp'],
    status: 'Academic project', context: 'ESPRIT',
    description: 'Academic ERP project exploring SAP S/4HANA modules across the manufacturing lifecycle.',
    diagram: { style: 'matrix', caption: 'Module scope', labels: erpScope },
    tools: ['SAP S/4HANA', 'FI', 'MM', 'PP', 'PM', 'AM'],
    solution: [
      'FI module — Supplier invoicing',
      'MM module — Material management',
      'PP module — Production planning',
      'PM & AM — Plant maintenance & asset management'
    ],
    contribution: 'FI module — Supplier invoicing.'
  },
  {
    id: 'hse-project', slug: 'hse-project', layout: 'compact',
    title: 'HSE — Health, Safety & Environment',
    domain: 'HSE', categories: ['quality', 'hse'],
    status: 'Academic project', context: 'ESPRIT',
    description: 'Industrial safety project focused on machine risk analysis and application of HSE standards.',
    diagram: { style: 'scope', caption: 'Assessment scope', labels: hseScope },
    tools: ['Risk Analysis', 'HSE Standards', 'Machine Safety'],
    solution: ['Machine risk assessment', 'Industrial HSE standards application'],
    contribution: 'Machine risk assessment.'
  }
];
