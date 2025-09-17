import { useState, useMemo } from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { ChevronRight, HelpCircle, MessageSquare, Phone, Mail } from 'lucide-react';

interface FAQItem {
  id: number;
  question: string;
  answer: string;
  topic: string;
  sopNumber?: string;
}

// Complete FAQs from all AGL SOPs
const faqs: FAQItem[] = [
  // Communication with ATC - SOP-201
  {
    id: 1,
    topic: 'Communication with ATC',
    sopNumber: 'SOP-201',
    question: "What is the purpose of exchanging information with ATC regarding AGL complaints?",
    answer: "To ensure proper communication and recording of AGL issues within AOCC and AGL teams for timely resolution."
  },
  {
    id: 2,
    topic: 'Communication with ATC',
    sopNumber: 'SOP-201',
    question: "How are AGL complaints received from ATC communicated and recorded within AOCC and AGL teams?",
    answer: "Complaints are received through established communication channels and recorded in the AOCC log system for tracking and follow-up."
  },
  {
    id: 3,
    topic: 'Communication with ATC',
    sopNumber: 'SOP-201',
    question: "Who is responsible for arranging permissions or closures of AGL circuits/areas when faults are reported?",
    answer: "The Shift Engineer coordinates with AOCC/ODM to arrange permissions and closures when faults are reported."
  },
  {
    id: 4,
    topic: 'Communication with ATC',
    sopNumber: 'SOP-201',
    question: "How are rectification updates and restoration details communicated back to ATC and other stakeholders?",
    answer: "Updates are communicated via established channels, logged in AOCC systems, and confirmed through formal handover procedures."
  },
  {
    id: 5,
    topic: 'Communication with ATC',
    sopNumber: 'SOP-201',
    question: "What is the escalation process if there is a delay in response to AGL complaints?",
    answer: "Delays are escalated through: Shift Engineer → AGL Manager → HOD → Airport Operations as per defined timelines."
  },

  // Lighting - SOP-202
  {
    id: 6,
    topic: 'Lighting',
    sopNumber: 'SOP-202',
    question: "What is the purpose of using runway stop bars and no entry bar lighting under all weather conditions at IGI Airport?",
    answer: "To control aircraft and vehicle movement at runway holding positions under all weather conditions, especially during low visibility operations."
  },
  {
    id: 7,
    topic: 'Lighting',
    sopNumber: 'SOP-202',
    question: "How are stop bar and no entry bar lights controlled during normal visibility versus low visibility (CAT II/III) operations?",
    answer: "During normal visibility, stop bars are selectively activated. During CAT II/III, all stop bars are mandatory and controlled through CMS with enhanced monitoring."
  },
  {
    id: 8,
    topic: 'Lighting',
    sopNumber: 'SOP-202',
    question: "What is the procedure for obtaining local control permissions for stop bar or no entry bar circuits during maintenance?",
    answer: "Request permission from AOCC, coordinate with CMS Engineer to switch to local mode, perform work, and restore to remote control after completion."
  },
  {
    id: 9,
    topic: 'Lighting',
    sopNumber: 'SOP-202',
    question: "Who is responsible for monitoring serviceability and coordinating with ATC, AOCC, and ODM for permissions and restoration?",
    answer: "The Shift Engineer monitors serviceability and coordinates with all stakeholders for permissions and system restoration."
  },
  {
    id: 10,
    topic: 'Lighting',
    sopNumber: 'SOP-202',
    question: "What is the escalation process if there is a delay in response related to stop bar or no entry bar lighting issues?",
    answer: "Immediate escalation to AGL Manager, then HOD if not resolved within defined time limits, given the critical safety nature of stop bars."
  },

  // Light Units Maintenance - SOP-203
  {
    id: 11,
    topic: 'Light Units Maintenance',
    sopNumber: 'SOP-203',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/203?",
    answer: "To establish procedures for inspection, repair, and replacement of AGL light units ensuring operational safety and compliance."
  },
  {
    id: 12,
    topic: 'Light Units Maintenance',
    sopNumber: 'SOP-203',
    question: "Who is responsible for allocating inspection and repair jobs for AGL light units?",
    answer: "The Shift Engineer allocates jobs based on priority, available resources, and operational requirements."
  },
  {
    id: 13,
    topic: 'Light Units Maintenance',
    sopNumber: 'SOP-203',
    question: "What permissions are required before entering the runway for AGL light maintenance?",
    answer: "Permission from AOCC/ODM must be obtained, and coordination with ATC is required before entering any runway area."
  },
  {
    id: 14,
    topic: 'Light Units Maintenance',
    sopNumber: 'SOP-203',
    question: "What personal protective equipment (PPE) must be worn during AGL light maintenance?",
    answer: "Safety helmet, safety shoes, high-visibility jacket, safety gloves, and appropriate eye protection as per work requirements."
  },
  {
    id: 15,
    topic: 'Light Units Maintenance',
    sopNumber: 'SOP-203',
    question: "What is the escalation process if there is a delay in response during light maintenance activities?",
    answer: "Escalate through defined hierarchy with time-bound responses to ensure minimal impact on operations."
  },

  // Substations - SOP-204
  {
    id: 16,
    topic: 'Substations',
    sopNumber: 'SOP-204',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/204?",
    answer: "To establish safe procedures for maintenance of AGL equipment in substations ensuring electrical safety and system reliability."
  },
  {
    id: 17,
    topic: 'Substations',
    sopNumber: 'SOP-204',
    question: "What safety measures and PPE must be followed during AGL equipment maintenance in substations?",
    answer: "Electrical PPE including insulated gloves, safety shoes, arc flash protection, and lockout/tagout procedures must be followed."
  },
  {
    id: 18,
    topic: 'Substations',
    sopNumber: 'SOP-204',
    question: "Who is responsible for seeking shutdown permission before carrying out maintenance work?",
    answer: "The maintenance team lead must coordinate with Electrical Department and AOCC for shutdown permissions."
  },
  {
    id: 19,
    topic: 'Substations',
    sopNumber: 'SOP-204',
    question: "What steps are followed once maintenance work is completed in substations?",
    answer: "System testing, removal of lockout/tagout, restoration of power, verification of operations, and formal handover to operations team."
  },
  {
    id: 20,
    topic: 'Substations',
    sopNumber: 'SOP-204',
    question: "What is the escalation process if there is a delay in response during substation maintenance activities?",
    answer: "Immediate escalation to Electrical HOD given the critical nature of power supply to AGL systems."
  },

  // Maintenance of Light Units - SOP-205
  {
    id: 21,
    topic: 'Maintenance of Light Units',
    sopNumber: 'SOP-205',
    question: "What procedures are followed for cleaning AGL light units in the workshop?",
    answer: "Systematic cleaning using approved solvents, inspection for damage, lens cleaning, and reassembly as per manufacturer specifications."
  },
  {
    id: 22,
    topic: 'Maintenance of Light Units',
    sopNumber: 'SOP-205',
    question: "How are light units tested after repair to ensure proper functionality?",
    answer: "Electrical testing for continuity, insulation resistance, photometric output verification, and beam alignment checks."
  },
  {
    id: 23,
    topic: 'Maintenance of Light Units',
    sopNumber: 'SOP-205',
    question: "Which PPE items are mandatory while performing cleaning and repair of AGL fixtures?",
    answer: "Safety glasses, gloves, lab coat, and appropriate respiratory protection when using cleaning chemicals."
  },
  {
    id: 24,
    topic: 'Maintenance of Light Units',
    sopNumber: 'SOP-205',
    question: "How should defective components and lamps be handled and disposed of?",
    answer: "Tagged, segregated, recorded in defect register, and disposed through authorized vendors as per environmental guidelines."
  },
  {
    id: 25,
    topic: 'Maintenance of Light Units',
    sopNumber: 'SOP-205',
    question: "What process is followed for storing and handling repaired and defective light materials?",
    answer: "Proper labeling, segregated storage areas, inventory management, and first-in-first-out rotation for spare parts."
  },

  // Manholes - SOP-206
  {
    id: 26,
    topic: 'Manholes',
    sopNumber: 'SOP-206',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/206 for working in manholes?",
    answer: "To ensure safe working procedures in confined spaces (manholes) for cable maintenance and repairs."
  },
  {
    id: 27,
    topic: 'Manholes',
    sopNumber: 'SOP-206',
    question: "What safety precautions must be followed before entering and working inside manholes?",
    answer: "Gas testing, proper ventilation, safety harness, confined space permit, and presence of a standby person are mandatory."
  },
  {
    id: 28,
    topic: 'Manholes',
    sopNumber: 'SOP-206',
    question: "What permissions are required from AOCC/ODM before opening pits or manholes on runways and taxiways?",
    answer: "Formal permission with defined time slots, area barricading requirements, and safety measures must be obtained."
  },
  {
    id: 29,
    topic: 'Manholes',
    sopNumber: 'SOP-206',
    question: "How are short circuits or open circuits identified and rectified inside manholes?",
    answer: "Using insulation resistance testing, visual inspection, systematic cable testing to locate and repair faults."
  },
  {
    id: 30,
    topic: 'Manholes',
    sopNumber: 'SOP-206',
    question: "What steps must be taken after completing manhole work before handing over control to ATC?",
    answer: "Ensure all tools removed, covers properly secured, area cleaned, safety check completed, and formal handover documented."
  },

  // Photometric Measurement - SOP-207
  {
    id: 31,
    topic: 'Photometric Measurement',
    sopNumber: 'SOP-207',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/207 for photometric measurement?",
    answer: "To establish procedures for measuring and verifying light output of runway lighting systems as per regulatory requirements."
  },
  {
    id: 32,
    topic: 'Photometric Measurement',
    sopNumber: 'SOP-207',
    question: "How often are photometric tests required for elevated and inset runway lights?",
    answer: "Quarterly for elevated lights and semi-annually for inset lights, or as specified by DGCA requirements."
  },
  {
    id: 33,
    topic: 'Photometric Measurement',
    sopNumber: 'SOP-207',
    question: "What is the role of MALMS equipment during photometric measurement of runway lighting?",
    answer: "Mobile Airfield Light Monitoring System (MALMS) provides automated measurement of light intensity and beam angles."
  },
  {
    id: 34,
    topic: 'Photometric Measurement',
    sopNumber: 'SOP-207',
    question: "What are the acceptance criteria for declaring a runway light unit serviceable or unserviceable?",
    answer: "Light output must be within 70-100% of rated intensity and beam angles within specified tolerances as per ICAO standards."
  },
  {
    id: 35,
    topic: 'Photometric Measurement',
    sopNumber: 'SOP-207',
    question: "What actions should be taken if photometric test results show lights below acceptable output or beam angle standards?",
    answer: "Immediate replacement or adjustment, re-testing, and documentation of corrective actions taken."
  },

  // Safety Risk Assessment - SOP-208
  {
    id: 36,
    topic: 'Safety Risk Assessment',
    sopNumber: 'SOP-208',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/208 for system safety risk assessment?",
    answer: "To establish systematic approach for identifying, assessing, and mitigating risks in AGL systems."
  },
  {
    id: 37,
    topic: 'Safety Risk Assessment',
    sopNumber: 'SOP-208',
    question: "How is Failure Mode and Effect Analysis (FMEA) applied to assess AGL system risks?",
    answer: "FMEA systematically identifies potential failures, their causes, effects, and criticality to prioritize preventive measures."
  },
  {
    id: 38,
    topic: 'Safety Risk Assessment',
    sopNumber: 'SOP-208',
    question: "What are the severity and probability classifications used in risk assessment?",
    answer: "Severity ranges from negligible to catastrophic; probability from extremely improbable to frequent, creating risk matrix."
  },
  {
    id: 39,
    topic: 'Safety Risk Assessment',
    sopNumber: 'SOP-208',
    question: "What standard mitigation measures are taken when CAT II/III lighting system failures occur?",
    answer: "Immediate notification to ATC, activation of backup systems, dispatch of maintenance teams, and implementation of contingency procedures."
  },
  {
    id: 40,
    topic: 'Safety Risk Assessment',
    sopNumber: 'SOP-208',
    question: "How is risk tolerability determined and categorized as acceptable, review, or unacceptable?",
    answer: "Based on risk matrix combining severity and probability, with defined thresholds for each category requiring different actions."
  },

  // Serviceability Inspection - SOP-209
  {
    id: 41,
    topic: 'Serviceability Inspection',
    sopNumber: 'SOP-209',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/209 for daily serviceability inspection?",
    answer: "To ensure daily verification of AGL system operational status meeting regulatory serviceability requirements."
  },
  {
    id: 42,
    topic: 'Serviceability Inspection',
    sopNumber: 'SOP-209',
    question: "Who is responsible for conducting daily inspections of runway and taxiway lighting systems?",
    answer: "Designated AGL technicians under supervision of Shift Engineer conduct daily inspections."
  },
  {
    id: 43,
    topic: 'Serviceability Inspection',
    sopNumber: 'SOP-209',
    question: "How is the AGL serviceability status checked, recorded, and circulated?",
    answer: "Visual inspection, CMS monitoring, recording in serviceability register, and circulation of reports to stakeholders."
  },
  {
    id: 44,
    topic: 'Serviceability Inspection',
    sopNumber: 'SOP-209',
    question: "What actions are taken if unserviceable lights are identified during inspection?",
    answer: "Immediate reporting, priority-based repair scheduling, temporary measures if required, and documentation of actions."
  },
  {
    id: 45,
    topic: 'Serviceability Inspection',
    sopNumber: 'SOP-209',
    question: "How frequently is the AGL serviceability report reviewed and by whom?",
    answer: "Daily by Shift Engineer, weekly by AGL Manager, and monthly by HOD for trend analysis and planning."
  },

  // BM Works - SOP-210
  {
    id: 46,
    topic: 'BM Works',
    sopNumber: 'SOP-210',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/210 for breakdown maintenance?",
    answer: "To establish procedures for rapid response and rectification of AGL system breakdowns on watch and ward basis."
  },
  {
    id: 47,
    topic: 'BM Works',
    sopNumber: 'SOP-210',
    question: "How are AGL complaints received and processed under watch and ward conditions?",
    answer: "24/7 monitoring through CMS, hotline complaints from ATC, automatic alarms, and routine patrol observations."
  },
  {
    id: 48,
    topic: 'BM Works',
    sopNumber: 'SOP-210',
    question: "What safety precautions must be followed by the maintenance team during breakdown works?",
    answer: "PPE compliance, area isolation, electrical safety procedures, coordination with ATC, and adherence to speed limits."
  },
  {
    id: 49,
    topic: 'BM Works',
    sopNumber: 'SOP-210',
    question: "How is control of AGL systems restored and handed back to ATC after maintenance?",
    answer: "System testing, verification of functionality, removal of lockouts, formal communication and handover to ATC."
  },
  {
    id: 50,
    topic: 'BM Works',
    sopNumber: 'SOP-210',
    question: "How are activities and temporary works recorded and followed up after breakdown maintenance?",
    answer: "Detailed logs, temporary repair tags, follow-up schedules for permanent repairs, and performance analysis."
  },

  // Local Control - SOP-211
  {
    id: 51,
    topic: 'Local Control',
    sopNumber: 'SOP-211',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/211 for local control of AGL circuits?",
    answer: "To establish procedures for safely transferring AGL circuits from remote to local control for maintenance activities."
  },
  {
    id: 52,
    topic: 'Local Control',
    sopNumber: 'SOP-211',
    question: "How does a Shift Engineer obtain permission from AOCC for taking AGL systems into local control?",
    answer: "Formal request with justification, time requirements, affected areas, and contingency measures must be submitted."
  },
  {
    id: 53,
    topic: 'Local Control',
    sopNumber: 'SOP-211',
    question: "What role does the CMS Engineer play in switching AGL circuits during local control?",
    answer: "CMS Engineer switches circuits from remote to local mode and back, monitoring system status throughout."
  },
  {
    id: 54,
    topic: 'Local Control',
    sopNumber: 'SOP-211',
    question: "What steps must be followed to hand back AGL circuits from local control to ATC in remote mode?",
    answer: "System testing, verification of remote functionality, removal of lockouts, formal handover with documentation."
  },
  {
    id: 55,
    topic: 'Local Control',
    sopNumber: 'SOP-211',
    question: "How is the status of AGL systems updated and communicated once local control is handed back?",
    answer: "CMS update, AOCC notification, ATC confirmation, and log entry completion with all relevant details."
  },

  // Monsoon Preparedness - SOP-212
  {
    id: 56,
    topic: 'Monsoon Preparedness',
    sopNumber: 'SOP-212',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/212 for monsoon preparedness?",
    answer: "To ensure AGL systems remain operational during monsoon through preventive measures and readiness activities."
  },
  {
    id: 57,
    topic: 'Monsoon Preparedness',
    sopNumber: 'SOP-212',
    question: "What preventive actions must be taken in low-lying areas to avoid water accumulation around AGL systems?",
    answer: "Drainage cleaning, sump pump verification, sealing of pits, and elevation of critical equipment where possible."
  },
  {
    id: 58,
    topic: 'Monsoon Preparedness',
    sopNumber: 'SOP-212',
    question: "How should light fixtures, transformer housing boxes, and cables be prepared before the monsoon season?",
    answer: "Sealing checks, gasket replacement, cable entry sealing, and application of waterproofing compounds."
  },
  {
    id: 59,
    topic: 'Monsoon Preparedness',
    sopNumber: 'SOP-212',
    question: "What checks must be carried out on CCR trip circuits and insulation resistance during monsoon readiness?",
    answer: "IR testing of all circuits, CCR trip testing, earth leakage monitoring, and documentation of baseline values."
  },
  {
    id: 60,
    topic: 'Monsoon Preparedness',
    sopNumber: 'SOP-212',
    question: "How is reliable and stable service of AGL systems ensured throughout the monsoon period?",
    answer: "Increased inspection frequency, standby equipment readiness, quick response teams, and enhanced monitoring."
  },

  // PM & BM Works - SOP-213
  {
    id: 61,
    topic: 'PM & BM Works',
    sopNumber: 'SOP-213',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/213 for preventive and breakdown maintenance with temporary closure?",
    answer: "To establish procedures for conducting maintenance requiring temporary closure of operational areas."
  },
  {
    id: 62,
    topic: 'PM & BM Works',
    sopNumber: 'SOP-213',
    question: "How is a temporary closure of an area initiated and approved for AGL maintenance?",
    answer: "Request through AOCC with justification, NOTAM issuance if required, and coordination with all stakeholders."
  },
  {
    id: 63,
    topic: 'PM & BM Works',
    sopNumber: 'SOP-213',
    question: "What steps are taken by the maintenance team once the closure is confirmed?",
    answer: "Area isolation, safety measures implementation, systematic work execution, and progress monitoring."
  },
  {
    id: 64,
    topic: 'PM & BM Works',
    sopNumber: 'SOP-213',
    question: "How is the system restored and handed back to ATC after rectification works?",
    answer: "Functional testing, area clearance, removal of barriers, formal handover with serviceability confirmation."
  },
  {
    id: 65,
    topic: 'PM & BM Works',
    sopNumber: 'SOP-213',
    question: "How are maintenance activities during temporary closures recorded and circulated?",
    answer: "Detailed work logs, closure reports, performance data, and circulation to AOCC, ATC, and management."
  },

  // Runway Works - SOP-214
  {
    id: 66,
    topic: 'Runway Works',
    sopNumber: 'SOP-214',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/214 for preventive maintenance on runways?",
    answer: "To establish safe procedures for conducting preventive maintenance on runway lighting systems."
  },
  {
    id: 67,
    topic: 'Runway Works',
    sopNumber: 'SOP-214',
    question: "How does AOCC/ODM coordinate with ATC to take over a runway for preventive maintenance?",
    answer: "Advanced planning, NOTAM issuance, defined time slots, and formal handover procedures with ATC."
  },
  {
    id: 68,
    topic: 'Runway Works',
    sopNumber: 'SOP-214',
    question: "What permissions are required before entering the runway and taking AGL circuits into local control?",
    answer: "ATC clearance, AOCC approval, runway inspection vehicle clearance, and radio communication establishment."
  },
  {
    id: 69,
    topic: 'Runway Works',
    sopNumber: 'SOP-214',
    question: "What steps must be followed by the maintenance team during and after preventive maintenance works on the runway?",
    answer: "Speed restrictions, continuous radio contact, systematic work execution, FOD prevention, and area inspection."
  },
  {
    id: 70,
    topic: 'Runway Works',
    sopNumber: 'SOP-214',
    question: "How is control of AGL systems restored and handed back to ATC after runway maintenance activities?",
    answer: "System verification, runway inspection, FOD check, formal handover with operational status confirmation."
  },

  // PAPI Calibration - SOP-215 & SOP-216
  {
    id: 71,
    topic: 'PAPI Calibration',
    sopNumber: 'SOP-215',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/215 for PAPI calibration?",
    answer: "To ensure PAPI systems provide accurate glide path guidance through regular calibration checks."
  },
  {
    id: 72,
    topic: 'PAPI Calibration',
    sopNumber: 'SOP-215',
    question: "How often should PAPI calibration checks be performed at IGI Airport runways?",
    answer: "Monthly ground checks and annual flight checks, or after any maintenance affecting alignment."
  },
  {
    id: 73,
    topic: 'PAPI Calibration',
    sopNumber: 'SOP-215',
    question: "What steps are followed to carry out ground calibration of PAPI units using a clinometer?",
    answer: "Unit leveling, angle measurement, adjustment to specified glide path angle, and verification checks."
  },
  {
    id: 74,
    topic: 'PAPI Calibration',
    sopNumber: 'SOP-215',
    question: "What procedures are taken to restore PAPI units and confirm their serviceability after calibration?",
    answer: "System testing, transition check, intensity verification, and operational confirmation with ATC."
  },
  {
    id: 75,
    topic: 'PAPI Calibration',
    sopNumber: 'SOP-215',
    question: "How are calibration activities documented and reported after completion?",
    answer: "Calibration certificates, angle measurements, test results, and submission to DGCA as required."
  },
  {
    id: 76,
    topic: 'PAPI Calibration',
    sopNumber: 'SOP-216',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/216 for PAPI calibration using a check stick?",
    answer: "To provide quick field verification of PAPI alignment using standardized check stick method."
  },
  {
    id: 77,
    topic: 'PAPI Calibration',
    sopNumber: 'SOP-216',
    question: "What permissions and control changes are required before carrying out PAPI calibration with a check stick?",
    answer: "AOCC permission, local control of PAPI system, and coordination with ATC for operational impact."
  },
  {
    id: 78,
    topic: 'PAPI Calibration',
    sopNumber: 'SOP-216',
    question: "How is the check stick used to verify the alignment and intensity of PAPI units?",
    answer: "Positioned at calibrated distance, visual verification of color transition at correct height for each unit."
  },
  {
    id: 79,
    topic: 'PAPI Calibration',
    sopNumber: 'SOP-216',
    question: "What actions are taken if abnormalities are observed during calibration with the check stick?",
    answer: "Immediate adjustment, re-verification, escalation if persistent, and documentation of corrective actions."
  },
  {
    id: 80,
    topic: 'PAPI Calibration',
    sopNumber: 'SOP-216',
    question: "How is the PAPI system restored and handed back to ATC after calibration is completed?",
    answer: "Final verification, removal of check equipment, system restoration to remote mode, and formal handover."
  },

  // OPS Area Excavation - SOP-217
  {
    id: 81,
    topic: 'OPS Area Excavation',
    sopNumber: 'SOP-217',
    question: "What is the purpose and scope of SOP No. P&E/AGL/SOP/217 for excavation works in OPS areas?",
    answer: "To ensure safe excavation practices protecting underground services and maintaining operational safety."
  },
  {
    id: 82,
    topic: 'OPS Area Excavation',
    sopNumber: 'SOP-217',
    question: "Why is identification of underground services (cables, pipelines) critical before excavation at IGI Airport?",
    answer: "To prevent damage to critical infrastructure, avoid service disruptions, and ensure personnel safety."
  },
  {
    id: 83,
    topic: 'OPS Area Excavation',
    sopNumber: 'SOP-217',
    question: "What approvals and No Objection Certificates (NOCs) are required before excavation can begin in the airside area?",
    answer: "NOCs from all utility owners, AOCC approval, method statement approval, and NOTAM if required."
  },
  {
    id: 84,
    topic: 'OPS Area Excavation',
    sopNumber: 'SOP-217',
    question: "How should agencies carry out marking and survey of routes before starting excavation works?",
    answer: "Cable detection equipment, reference to as-built drawings, trial pits, and physical marking of services."
  },
  {
    id: 85,
    topic: 'OPS Area Excavation',
    sopNumber: 'SOP-217',
    question: "How are updated route details incorporated into the IGI Airport Grid map after completion of excavation works?",
    answer: "As-built surveys, documentation submission, GIS database update, and circulation of revised drawings."
  },

  // IR Check Cables - SOP-218
  {
    id: 86,
    topic: 'IR Check Cables',
    sopNumber: 'SOP-218',
    question: "What is the purpose of conducting an Insulation Resistance (IR) check on AGL series cables?",
    answer: "To verify cable insulation integrity, detect deterioration, and prevent failures in AGL circuits."
  },
  {
    id: 87,
    topic: 'IR Check Cables',
    sopNumber: 'SOP-218',
    question: "Which instrument is recommended for performing the IR test on AGL cables, and how is its serviceability verified?",
    answer: "5KV megger is recommended, verified through calibration certificate and self-test function before use."
  },
  {
    id: 88,
    topic: 'IR Check Cables',
    sopNumber: 'SOP-218',
    question: "What safety precautions must be taken before starting the meggering process for AGL primary cables?",
    answer: "Circuit isolation, lockout/tagout, discharge of cables, PPE use, and area barricading."
  },
  {
    id: 89,
    topic: 'IR Check Cables',
    sopNumber: 'SOP-218',
    question: "How is the IR test conducted between phase-to-earth and phase-to-phase terminals of the cable?",
    answer: "Apply test voltage for 60 seconds, record stabilized reading, compare with standards, and document results."
  },
  {
    id: 90,
    topic: 'IR Check Cables',
    sopNumber: 'SOP-218',
    question: "What are the key outputs of the IR check, and how are the test results recorded?",
    answer: "Insulation resistance values in megohms, trending data, pass/fail status, and maintenance recommendations."
  },

  // Improvement Works - SOP-219
  {
    id: 91,
    topic: 'Improvement Works',
    sopNumber: 'SOP-219',
    question: "What is the purpose of this SOP on improvement works at the airside?",
    answer: "To establish procedures for implementing upgrades and improvements to AGL infrastructure safely."
  },
  {
    id: 92,
    topic: 'Improvement Works',
    sopNumber: 'SOP-219',
    question: "Which types of installations are covered under airside improvement works?",
    answer: "New lighting systems, cable replacements, control system upgrades, and infrastructure modernization projects."
  },
  {
    id: 93,
    topic: 'Improvement Works',
    sopNumber: 'SOP-219',
    question: "What approvals and permissions are required before starting improvement works, including NOTAM procedures?",
    answer: "Project approval, AOCC clearance, NOTAM issuance for operational impact, and stakeholder coordination."
  },
  {
    id: 94,
    topic: 'Improvement Works',
    sopNumber: 'SOP-219',
    question: "What safety measures (barricading, lighting, power shutdown) must be followed during execution of improvement works?",
    answer: "Area isolation, temporary lighting, electrical isolation procedures, and continuous safety monitoring."
  },
  {
    id: 95,
    topic: 'Improvement Works',
    sopNumber: 'SOP-219',
    question: "How is the area restored and handed back to AOCC/ATC after completion of improvement works?",
    answer: "Testing and commissioning, area cleanup, documentation completion, and formal operational handover."
  },

  // Safeguarding & LVP - SOP-220
  {
    id: 96,
    topic: 'Safeguarding & LVP',
    sopNumber: 'SOP-220',
    question: "What is the purpose of safeguarding and LVP (Low Visibility Procedure) operations at IGI Airport?",
    answer: "To ensure AGL systems maintain required performance during low visibility conditions for safe aircraft operations."
  },
  {
    id: 97,
    topic: 'Safeguarding & LVP',
    sopNumber: 'SOP-220',
    question: "How is the UPS and AGL circuit power supply monitored during CAT II/III conditions?",
    answer: "Continuous monitoring through CMS/SCADA, redundancy checks, and immediate response to any power anomalies."
  },
  {
    id: 98,
    topic: 'Safeguarding & LVP',
    sopNumber: 'SOP-220',
    question: "Which regulatory standards (e.g., DGCA CAR) must AGL circuits comply with during LVP operations?",
    answer: "DGCA CAR Section 4 Series F Part II, ICAO Annex 14, and specific CAT II/III serviceability requirements."
  },
  {
    id: 99,
    topic: 'Safeguarding & LVP',
    sopNumber: 'SOP-220',
    question: "What actions are taken in case of abnormalities such as UPS fault, input failure, or distribution board issues during CAT III conditions?",
    answer: "Immediate switchover to backup, technical team dispatch, ATC notification, and contingency plan activation."
  },
  {
    id: 100,
    topic: 'Safeguarding & LVP',
    sopNumber: 'SOP-220',
    question: "Who is responsible for monitoring CMS, SCADA, and ensuring uninterrupted AGL operations during LVP?",
    answer: "Dedicated monitoring team with defined roles for CMS operator, technical support, and escalation personnel."
  },

  // Assets - SOP-221
  {
    id: 101,
    topic: 'Assets',
    sopNumber: 'SOP-221',
    question: "What is the purpose of the Asset Management SOP for airside equipment at IGI Airport?",
    answer: "To establish lifecycle management procedures for AGL assets from procurement to disposal."
  },
  {
    id: 102,
    topic: 'Assets',
    sopNumber: 'SOP-221',
    question: "Which stages of the asset lifecycle are covered under this SOP (procurement, installation, O&M, disposal)?",
    answer: "All stages including planning, procurement, installation, commissioning, O&M, refurbishment, and disposal."
  },
  {
    id: 103,
    topic: 'Assets',
    sopNumber: 'SOP-221',
    question: "What key technical and regulatory requirements must be considered before procurement of an asset?",
    answer: "DGCA compliance, ICAO standards, manufacturer certifications, compatibility, and lifecycle cost analysis."
  },
  {
    id: 104,
    topic: 'Assets',
    sopNumber: 'SOP-221',
    question: "How are installation, testing, commissioning, and handover of new assets managed and documented?",
    answer: "Project management protocols, stage-wise testing, commissioning certificates, and formal handover documentation."
  },
  {
    id: 105,
    topic: 'Assets',
    sopNumber: 'SOP-221',
    question: "What is the process for asset replacement, disposal, and approval of CAPEX/OPEX for upgrades?",
    answer: "Condition assessment, business case preparation, approval hierarchy, and environmentally compliant disposal."
  },

  // Human Factors - SOP-222
  {
    id: 106,
    topic: 'Human Factors',
    sopNumber: 'SOP-222',
    question: "What is the purpose of addressing human factors in airside engineering and maintenance works?",
    answer: "To optimize human performance, reduce errors, and enhance safety through ergonomic and psychological considerations."
  },
  {
    id: 107,
    topic: 'Human Factors',
    sopNumber: 'SOP-222',
    question: "How are recruitment, induction, and duty allocation handled for new staff working in the airside environment?",
    answer: "Competency-based selection, comprehensive induction program, and skill-matched duty allocation."
  },
  {
    id: 108,
    topic: 'Human Factors',
    sopNumber: 'SOP-222',
    question: "What measures are taken to monitor and manage fatigue, stress, and overall wellbeing of personnel?",
    answer: "Duty hour limits, fatigue risk management, stress monitoring, and employee assistance programs."
  },
  {
    id: 109,
    topic: 'Human Factors',
    sopNumber: 'SOP-222',
    question: "How is the performance of individuals and service providers evaluated and improved under this SOP?",
    answer: "Regular performance reviews, competency assessments, training needs analysis, and continuous improvement."
  },
  {
    id: 110,
    topic: 'Human Factors',
    sopNumber: 'SOP-222',
    question: "What initiatives are included to make the workplace a 'Great Place to Work' (GPTW) for airside engineering staff?",
    answer: "Recognition programs, career development, work-life balance initiatives, and team building activities."
  },

  // Runway Crossing Lights - SOP-223
  {
    id: 111,
    topic: 'Runway Crossing Lights',
    sopNumber: 'SOP-223',
    question: "What is the purpose of the Runway Crossing Lights SOP at IGI Airport?",
    answer: "To establish procedures for operation and maintenance of runway crossing lights preventing runway incursions."
  },
  {
    id: 112,
    topic: 'Runway Crossing Lights',
    sopNumber: 'SOP-223',
    question: "On which runways and taxiway intersections are the runway crossing lights installed?",
    answer: "At all runway/taxiway intersections where runway incursion risk assessment indicates requirement."
  },
  {
    id: 113,
    topic: 'Runway Crossing Lights',
    sopNumber: 'SOP-223',
    question: "How are the crossing lights operated and interlocked with stop bar and lead-on lights?",
    answer: "Automated interlocking through AGL control system synchronized with stop bar and lead-on operations."
  },
  {
    id: 114,
    topic: 'Runway Crossing Lights',
    sopNumber: 'SOP-223',
    question: "What happens if adjacent lamp/ASD failures are observed in the runway crossing lights?",
    answer: "Automatic alarm generation, maintenance dispatch, temporary measures, and priority repair scheduling."
  },
  {
    id: 115,
    topic: 'Runway Crossing Lights',
    sopNumber: 'SOP-223',
    question: "What is the procedure for corrective or breakdown maintenance of runway crossing lights, including permissions for local control?",
    answer: "AOCC coordination, local control transfer, safety measures, rapid repair, and system restoration."
  },

  // Serviceability - SOP-224
  {
    id: 116,
    topic: 'Serviceability',
    sopNumber: 'SOP-224',
    question: "What is the purpose of reporting the serviceability status of AGL circuits at IGI Airport?",
    answer: "To ensure compliance with regulatory requirements and maintain operational safety standards."
  },
  {
    id: 117,
    topic: 'Serviceability',
    sopNumber: 'SOP-224',
    question: "How are serviceability requirements defined for CAT I, CAT II, and CAT III operations as per DGCA CAR?",
    answer: "Specific percentages for each system: CAT I (85%), CAT II (95%), CAT III (95-100%) depending on system criticality."
  },
  {
    id: 118,
    topic: 'Serviceability',
    sopNumber: 'SOP-224',
    question: "What actions are taken if the serviceability of AGL systems falls below the prescribed requirements?",
    answer: "Immediate notification, downgrade of operational category, priority maintenance, and restoration activities."
  },
  {
    id: 119,
    topic: 'Serviceability',
    sopNumber: 'SOP-224',
    question: "Who is responsible for monitoring, reporting, and escalating unserviceability cases of AGL circuits?",
    answer: "Shift Engineer for monitoring, AGL Manager for reporting, and HOD for escalation to airport operations."
  },
  {
    id: 120,
    topic: 'Serviceability',
    sopNumber: 'SOP-224',
    question: "How frequently are AGL serviceability reports generated and to whom are they circulated?",
    answer: "Daily reports to operations, weekly summaries to management, and immediate notifications for critical failures."
  }
];

interface SegsFAQSidebarProps {
  selectedTopics?: string[];
  onFAQClick?: (question: string) => void;
}

export function SegsFAQSidebar({ selectedTopics = [], onFAQClick }: SegsFAQSidebarProps) {
  const [showHelp, setShowHelp] = useState(false);

  // Filter FAQs based on selected topics
  const filteredFAQs = useMemo(() => {
    if (selectedTopics.length === 0) {
      return faqs;
    }
    return faqs.filter(faq => selectedTopics.includes(faq.topic));
  }, [selectedTopics]);

  // Group FAQs by topic
  const groupedFAQs = useMemo(() => {
    const groups: Record<string, FAQItem[]> = {};
    filteredFAQs.forEach(faq => {
      if (!groups[faq.topic]) {
        groups[faq.topic] = [];
      }
      groups[faq.topic].push(faq);
    });
    return groups;
  }, [filteredFAQs]);

  const handleFAQClick = (faq: FAQItem) => {
    onFAQClick?.(faq.question);
  };

  return (
    <div className="h-full flex flex-col">
      {/* FAQ List */}
      <div className="flex-1 overflow-auto px-4 py-3">
        {selectedTopics.length > 0 && (
          <div className="mb-3 text-xs text-muted-foreground">
            Showing FAQs for {selectedTopics.length} selected topic{selectedTopics.length !== 1 ? 's' : ''}
          </div>
        )}
        
        {Object.entries(groupedFAQs).map(([topic, topicFaqs]) => (
          <div key={topic} className="mb-4">
            <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
              {topic}
            </h4>
            <div className="space-y-2">
              {topicFaqs.map((faq) => (
                <Card
                  key={faq.id}
                  className="p-3 cursor-pointer transition-all hover:bg-muted/30"
                  onClick={() => handleFAQClick(faq)}
                >
                  <div className="flex items-start gap-2">
                    <ChevronRight className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      {faq.sopNumber && (
                        <span className="text-xs text-muted-foreground font-medium">
                          {faq.sopNumber}:{' '}
                        </span>
                      )}
                      <p className="text-sm font-medium leading-tight inline">
                        {faq.question}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))}

        {filteredFAQs.length === 0 && (
          <div className="text-center text-sm text-muted-foreground py-8">
            No FAQs available for the selected topics
          </div>
        )}
      </div>

      {/* Get Help Section - Aligned with chat input */}
      <div className="border-t bg-background">
        <div className="px-4 py-4">
          <Button
            variant="ghost"
            className="w-full justify-between"
            onClick={() => setShowHelp(!showHelp)}
          >
            <span className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4" />
              Get Help ?
            </span>
            <ChevronRight 
              className={`h-4 w-4 transition-transform ${
                showHelp ? 'rotate-90' : ''
              }`}
            />
          </Button>
          
          {showHelp && (
            <div className="mt-3 space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs"
                onClick={() => window.location.href = 'mailto:support@gmr.aero'}
              >
                <Mail className="h-3 w-3 mr-2" />
                Email Support
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs"
                onClick={() => window.location.href = 'tel:+911234567890'}
              >
                <Phone className="h-3 w-3 mr-2" />
                Call Helpdesk
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs"
              >
                <MessageSquare className="h-3 w-3 mr-2" />
                Live Chat
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}