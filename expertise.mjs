import { projects } from './projects.mjs';

const professional = 'Professional Application';
const training = 'Certified Training';

const sources = {
  leoni: { title: 'LEONI Mateur Sud', href: '#experience-leoni-production', context: professional },
  casco: { title: 'CASCO Automotive Tunisia', href: '#experience-casco-graduation', context: professional },
  stirDesign: { title: 'STIR · Pumping system study', href: '#experience-stir-graduation', context: professional },
  stirMaintenance: { title: 'STIR · Electromechanical maintenance', href: '#experience-stir-maintenance', context: professional },
  cimentsPLC: { title: 'Les Ciments de Bizerte · PLC internship', href: '#experience-ciments-plc', context: professional },
  cimentsReliability: { title: 'Les Ciments de Bizerte · Reliability internship', href: '#experience-ciments-reliability', context: professional },
  esprit: { title: 'ESPRIT · Mechatronics degree', href: '#degree-mechatronics', context: 'Academic Experience' },
  iso: { title: 'ISO 9001 Internal Audit', href: '#credential-iso-9001', context: training },
  nvidia: { title: 'NVIDIA · AI for Predictive Maintenance', href: '#credential-nvidia', context: training },
  cv: { title: 'CV · Skills', href: 'Taha_Haddad_CV.pdf?v=6b5bc748fb55', context: 'Technical Fundamentals' }
};

const projectSources = new Map(projects.map(({ id, slug, title }) => [
  id, { title, href: `case-${slug}.html`, context: 'Engineering Project' }
]));

function evidence(sourceId, competency, description, skills = []) {
  const source = sources[sourceId] || projectSources.get(sourceId);
  if (!source) throw new Error(`Unknown expertise source: ${sourceId}`);
  return { ...source, competency, description, skills };
}

export const expertisePillars = [
  {
    id: 'industry', title: 'Industry', subtitle: 'Production, quality & risk',
    domains: [
      {
        id: 'production', title: 'Production & Continuous Improvement',
        description: 'Monitor automotive manufacturing performance, coordinate cross-functional production activity and document process changes.',
        groups: {
          Competencies: ['Production Supervision', 'Process Analysis', 'Process Optimization', 'KPI Monitoring', 'Continuous Improvement', 'Technical Documentation', 'Wiring Harness Manufacturing'],
          Methods: ['Lean Manufacturing', '8D', 'PDCA'],
          'Collaboration & Problem Solving': ['Cross-functional Coordination', 'Technical Coordination', 'Teamwork', 'Analytical Thinking', 'Problem Solving', 'Ownership', 'Organization', 'Adaptability', 'Time Management']
        },
        applications: [
          evidence('leoni', 'Production performance and process improvement', 'Monitor production KPIs, maintain work procedures and contribute to 8D and PDCA activities in wiring harness manufacturing.', ['Production Supervision', 'KPI Monitoring', 'Technical Documentation', 'Wiring Harness Manufacturing', '8D', 'PDCA', 'Continuous Improvement', 'Cross-functional Coordination']),
          evidence('cv', 'Lean methods and engineering practice', 'Lean manufacturing, process analysis and collaborative problem solving are listed in the CV skills summary.', ['Lean Manufacturing', 'Process Analysis', 'Analytical Thinking', 'Problem Solving', 'Teamwork', 'Ownership', 'Adaptability'])
        ]
      },
      {
        id: 'quality-risk', title: 'Quality & Process Risk',
        description: 'Identify production risks, define controls and contribute to structured problem solving in automotive manufacturing.',
        groups: {
          Competencies: ['PFMEA / AMDEC Process', 'Root Cause Analysis', 'Special Characteristics', 'Control Plan'],
          'Methods & standards': ['AIAG & VDA', 'Severity, Occurrence & Detection', 'Action Priority', 'IATF 16949', '5 Whys']
        },
        applications: [
          evidence('leoni', 'PFMEA for wiring harness production', 'Lead process FMEAs and align Action Priority, Control Plans and special characteristics with cross-functional teams.', ['PFMEA / AMDEC Process', 'AIAG & VDA', 'Severity, Occurrence & Detection', 'Action Priority', 'Control Plan', 'Special Characteristics', 'IATF 16949']),
          evidence('cv', 'Root cause analysis methods', 'The CV identifies 5 Whys alongside 8D and PDCA as problem-solving methods.', ['Root Cause Analysis', '5 Whys'])
        ]
      },
      {
        id: 'supplier-quality', title: 'Supplier Quality & Standards',
        description: 'Inspect incoming electronic assemblies and wiring products, document decisions and support supplier non-conformity follow-up.',
        groups: {
          Competencies: ['Supplier Quality', 'Incoming Inspection', 'Non-conformity Analysis'],
          'Applied standards': ['IPC-A-610', 'IPC-A-620', 'IATF 16949'],
          'Technical Fundamentals': ['PPAP', 'APQP', 'ISO 9001']
        },
        applications: [
          evidence('casco', 'Incoming inspection and supplier follow-up', 'Applied IPC acceptance criteria to electronic assemblies, cables and harnesses and documented supplier inspection workflows.', ['Supplier Quality', 'Incoming Inspection', 'Non-conformity Analysis', 'IPC-A-610', 'IPC-A-620', 'IATF 16949']),
          evidence('digital-quality-control', 'Supplier inspection traceability', 'Implemented digital inspection records and supplier quality reporting.'),
          evidence('iso', 'Quality management systems', 'Internal audit training listed under Education & Certifications.', ['ISO 9001']),
          evidence('cv', 'Production part approval fundamentals', 'PPAP is listed in the CV skills summary.', ['PPAP'])
        ]
      }
    ]
  },
  {
    id: 'engineering', title: 'Engineering', subtitle: 'Mechanics, automation & robotics',
    domains: [
      {
        id: 'mechanical', title: 'Mechanical Design & Reliability',
        description: 'Apply mechanical design, fluid mechanics and maintenance methods to industrial equipment and pumping systems.',
        groups: {
          Competencies: ['Mechanical Design', 'Technical Drawing', 'Fluid Mechanics', 'Industrial Pumping Systems', 'Industrial Maintenance', 'Reliability Engineering'],
          'Design tools': ['SolidWorks', 'AutoCAD', 'CATIA'],
          'Methods & standards': ['NFPA 20', 'ASME/ANSI B36.10', 'FMECA']
        },
        applications: [
          evidence('stirDesign', 'Industrial pumping system sizing', 'Sized a pumping system and prepared drawings and specifications using NFPA 20 and ASME/ANSI B36.10.', ['Mechanical Design', 'Technical Drawing', 'Fluid Mechanics', 'Industrial Pumping Systems', 'NFPA 20', 'ASME/ANSI B36.10']),
          evidence('stirMaintenance', 'Preventive and corrective maintenance', 'Supported fault diagnosis and maintenance of motors, pumps and rotating equipment.', ['Industrial Maintenance']),
          evidence('cimentsReliability', 'Reliability and failure analysis', 'Used FMECA to study water-tube boiler failures and identify preventive and corrective actions.', ['Reliability Engineering', 'FMECA']),
          evidence('tech-harvest', 'Sensor mounts and housing', 'Used SolidWorks and additive manufacturing to develop sensor supports for a greenhouse prototype.', ['SolidWorks']),
          evidence('cv', 'Technical drawing', 'The CV lists AutoCAD for reading technical drawings.', ['AutoCAD'])
        ]
      },
      {
        id: 'automation', title: 'Automation & Electromechanics',
        description: 'Connect sensing, actuation and electromechanical equipment with industrial control and troubleshooting.',
        groups: {
          Competencies: ['Sensors & Actuators', 'Electromechanical Systems', 'Industrial Automation'],
          'Technical Fundamentals': ['PLC / SCADA Fundamentals', 'TIA Portal']
        },
        applications: [
          evidence('cimentsPLC', 'PLC programming and troubleshooting', 'Programmed and maintained PLCs and supported industrial automation troubleshooting during the internship.', ['Industrial Automation']),
          evidence('stirMaintenance', 'Electromechanical equipment', 'Maintained motors, pumps and rotating equipment.', ['Electromechanical Systems']),
          evidence('environmental-monitoring', 'Sensing and actuator control', 'The academic project integrated environmental monitoring with servo-controlled water flow.', ['Sensors & Actuators']),
          evidence('cv', 'Automation fundamentals', 'PLC and SCADA are listed as fundamentals in the CV.', ['PLC / SCADA Fundamentals'])
        ]
      },
      {
        id: 'robotics-electronics', title: 'Robotics & PCB Design',
        description: 'Model robotic mechanisms and design electronics for sensing and embedded control.',
        groups: {
          Competencies: ['Robotics', 'Kinematics', 'System Modeling', 'Electronics', 'PCB Design'],
          'Tools & platforms': ['SCARA', 'Altium Designer', 'Arduino']
        },
        applications: [
          evidence('scara-project', 'Four-axis robotic manipulator', 'Modeled a 4-DOF SCARA manipulator and developed its kinematic analysis and educational control concept.', ['Robotics', 'Kinematics', 'System Modeling', 'SCARA']),
          evidence('aeroguardespr', 'Air quality monitoring PCB', 'Designed an Altium PCB for particulate and gas sensing with Arduino-based processing.', ['Electronics', 'PCB Design', 'Altium Designer', 'Arduino'])
        ]
      }
    ]
  },
  {
    id: 'intelligence', title: 'Intelligence', subtitle: 'Data, workflows & embedded systems',
    domains: [
      {
        id: 'digitalization', title: 'Digital Workflows & Reporting',
        description: 'Turn industrial records into traceable workflows and reporting for quality and production teams.',
        groups: {
          Competencies: ['Industrial Digitalization', 'Data Analytics', 'Dashboard Development'],
          'Tools & platforms': ['Power BI', 'Advanced Excel', 'Power Automate', 'Microsoft Forms', 'SharePoint']
        },
        applications: [
          evidence('digital-quality-control', 'Digital incoming inspection at CASCO', 'Automated the collection of incoming inspection records and created supplier reporting in Power BI.', ['Industrial Digitalization', 'Power Automate', 'Microsoft Forms', 'SharePoint', 'Dashboard Development']),
          evidence('leoni', 'Production KPI reporting', 'Use Power BI and Excel to track production performance and support process improvement.', ['Power BI', 'Advanced Excel', 'Data Analytics'])
        ]
      },
      {
        id: 'erp', title: 'ERP & Production Data',
        description: 'Use production data in industrial settings and explore how ERP supports planning, materials, finance and maintenance.',
        groups: {
          Competencies: ['SAP production data', 'Material Tracking', 'Maintenance KPIs'],
          'Tools & platforms': ['SAP S/4HANA', 'WinDev'],
          'Academic modules': ['FI', 'MM', 'PP', 'PM', 'AM']
        },
        applications: [
          evidence('leoni', 'Production data in SAP', 'Use SAP for production data in wiring harness manufacturing.', ['SAP production data']),
          evidence('sap-s4hana', 'ERP across the manufacturing lifecycle', 'Explored supplier invoicing, material management, production planning, maintenance and asset management in an academic project.', ['SAP S/4HANA', 'FI', 'MM', 'PP', 'PM', 'AM']),
          evidence('material-tracking', 'Production material tracking', 'The academic WinDev application tracked material levels, generated production alerts and calculated maintenance KPIs.', ['Material Tracking', 'Maintenance KPIs', 'WinDev'])
        ]
      },
      {
        id: 'embedded', title: 'Embedded Systems, IoT & AI',
        description: 'Integrate embedded sensing, telemetry and visualization. Apply image classification in greenhouse prototyping.',
        groups: {
          Competencies: ['Embedded Systems', 'IoT', 'Artificial Intelligence', 'Predictive Maintenance'],
          'Hardware & protocols': ['STM32', 'ESP32', 'MQTT'],
          'Software & programming': ['Node-RED', 'Python', 'TensorFlow', 'MATLAB']
        },
        applications: [
          evidence('tech-harvest', 'Greenhouse IoT and image classification', 'Integrated ESP32 sensing and MQTT, built Node-RED dashboards and trained a TensorFlow CNN for image-based plant disease detection.', ['IoT', 'Artificial Intelligence', 'ESP32', 'MQTT', 'Node-RED', 'TensorFlow', 'Python']),
          evidence('environmental-monitoring', 'Embedded environmental monitoring', 'The academic project combined STM32 sensing and servo control with MQTT telemetry and live dashboards.', ['STM32', 'Embedded Systems']),
          evidence('cv', 'Automation and programming tools', 'MATLAB is listed among automation and programming skills in the CV.', ['MATLAB']),
          evidence('nvidia', 'Predictive maintenance training', 'Training in AI applications for predictive maintenance listed under Education & Certifications.', ['Predictive Maintenance']),
          evidence('esprit', 'Mechatronics studies', 'Engineering degree in Mechatronics with a specialization in Management Systems & Automation.')
        ]
      }
    ]
  }
];

export const applicationHighlights = ['quality-risk', 'mechanical', 'robotics-electronics', 'digitalization'];
