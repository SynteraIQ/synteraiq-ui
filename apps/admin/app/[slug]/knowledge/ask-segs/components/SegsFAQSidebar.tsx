import { useState } from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { ChevronRight, HelpCircle, MessageSquare, Phone, Mail } from 'lucide-react';

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

// FAQs from AGL SOPs document
const faqs: FAQItem[] = [
  {
    id: 1,
    question: "What is the purpose of exchanging information with ATC regarding AGL complaints?",
    answer: "To ensure proper communication and recording of AGL issues within AOCC and AGL teams for timely resolution."
  },
  {
    id: 2,
    question: "How are AGL complaints received from ATC communicated and recorded?",
    answer: "Complaints are received through established communication channels and recorded in the AOCC log system for tracking and follow-up."
  },
  {
    id: 3,
    question: "Who is responsible for arranging permissions or closures of AGL circuits?",
    answer: "The Shift Engineer coordinates with AOCC/ODM to arrange permissions and closures when faults are reported."
  },
  {
    id: 4,
    question: "What is the purpose of using stop bar and no entry bar lighting?",
    answer: "To control aircraft and vehicle movement at runway holding positions under all weather conditions, especially during low visibility operations."
  },
  {
    id: 5,
    question: "How are stop bar lights controlled during CAT II/III operations?",
    answer: "Stop bars are controlled through the CMS system with enhanced monitoring during low visibility conditions to ensure compliance with CAT II/III requirements."
  },
  {
    id: 6,
    question: "What PPE must be worn during AGL light maintenance?",
    answer: "Safety helmet, safety shoes, high-visibility jacket, safety gloves, and appropriate eye protection as per the work requirements."
  },
  {
    id: 7,
    question: "What permissions are required before entering the runway for maintenance?",
    answer: "Permission from AOCC/ODM must be obtained, and coordination with ATC is required before entering any runway area."
  },
  {
    id: 8,
    question: "How often are photometric tests required for runway lights?",
    answer: "Photometric tests should be performed as per maintenance schedule - typically quarterly for elevated lights and semi-annually for inset lights."
  },
  {
    id: 9,
    question: "What safety precautions must be followed before entering manholes?",
    answer: "Gas testing, proper ventilation, safety harness, confined space permit, and presence of a standby person are mandatory."
  },
  {
    id: 10,
    question: "How is PAPI calibration performed?",
    answer: "PAPI calibration is done using a clinometer for ground calibration and check stick for verification, ensuring proper glide path angle."
  },
  {
    id: 11,
    question: "What is the escalation process for delayed AGL responses?",
    answer: "Delays are escalated through the chain: Shift Engineer → AGL Manager → HOD → Airport Operations as per defined timelines."
  },
  {
    id: 12,
    question: "How are short circuits identified and rectified in manholes?",
    answer: "Using insulation resistance testing, visual inspection, and systematic cable testing to locate and repair the fault."
  },
  {
    id: 13,
    question: "What are the serviceability requirements for CAT III operations?",
    answer: "Minimum 95% serviceability for approach, runway edge, and centerline lights; 100% for stop bars as per DGCA CAR."
  },
  {
    id: 14,
    question: "How is the AGL serviceability status checked and recorded?",
    answer: "Daily inspections are conducted, results are recorded in the serviceability register, and reports are circulated to stakeholders."
  },
  {
    id: 15,
    question: "What is MALMS equipment used for?",
    answer: "Mobile Airfield Light Monitoring System (MALMS) is used for photometric measurement and monitoring of runway lighting performance."
  },
  {
    id: 16,
    question: "How should defective light components be handled?",
    answer: "Defective components should be tagged, segregated, recorded in the defect register, and disposed of as per environmental guidelines."
  },
  {
    id: 17,
    question: "What is the procedure for taking AGL circuits into local control?",
    answer: "Request permission from AOCC, coordinate with CMS Engineer, switch to local mode, perform work, and restore to remote control."
  },
  {
    id: 18,
    question: "What monsoon preparedness is required for AGL systems?",
    answer: "Check drainage, seal cable entries, test insulation resistance, verify CCR trip circuits, and ensure water pumps are operational."
  },
  {
    id: 19,
    question: "How is IR testing conducted on AGL cables?",
    answer: "Using a 5KV megger, test phase-to-earth and phase-to-phase after ensuring circuit isolation and proper safety measures."
  },
  {
    id: 20,
    question: "What approvals are needed for excavation in airside areas?",
    answer: "NOCs from all stakeholders, underground service survey, NOTAM if required, and AOCC permission before starting work."
  },
  {
    id: 21,
    question: "How are runway crossing lights operated?",
    answer: "Automatically interlocked with stop bars and lead-on lights, activated based on runway occupancy and ATC clearance."
  },
  {
    id: 22,
    question: "What is FMEA in AGL system risk assessment?",
    answer: "Failure Mode and Effect Analysis - a systematic approach to identify potential failures and assess their impact on operations."
  },
  {
    id: 23,
    question: "How frequently should daily serviceability inspections be done?",
    answer: "Daily inspections must be conducted every 24 hours, preferably during low traffic periods or as coordinated with ATC."
  },
  {
    id: 24,
    question: "What is the role of CMS Engineer during local control?",
    answer: "CMS Engineer switches the circuits from remote to local mode and back, monitoring system status throughout the process."
  },
  {
    id: 25,
    question: "How are temporary closures managed for maintenance?",
    answer: "Request closure through AOCC, obtain NOTAM if needed, coordinate with ATC, complete work, and restore area with proper handover."
  }
];

interface SegsFAQSidebarProps {
  onFAQClick?: (question: string) => void;
}

export function SegsFAQSidebar({ onFAQClick }: SegsFAQSidebarProps) {
  const [showHelp, setShowHelp] = useState(false);

  const handleFAQClick = (faq: FAQItem) => {
    onFAQClick?.(faq.question);
  };

  return (
    <div className="h-full flex flex-col">
      {/* FAQ List */}
      <div className="flex-1 overflow-auto px-4 py-3">
        <div className="space-y-2">
          {faqs.map((faq) => (
            <Card
              key={faq.id}
              className="p-3 cursor-pointer transition-all hover:bg-muted/30"
              onClick={() => handleFAQClick(faq)}
            >
              <div className="flex items-start gap-2">
                <ChevronRight className="h-4 w-4 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium leading-tight">
                    {faq.question}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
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