import { Button } from "ui-kit/shared/buttons/Button";
import { useHandleSmartAutoFill } from './useHandleSmartAutoFill.hook';
import { Input } from '@ui/input';
import { AttachmentsComponent, Attachment } from 'ui-kit/shared/form/Attachments';
import { Textarea } from 'ui-kit/shared/form/Textarea';
import { Sparkle } from "lucide-react";

interface FormCreateProposalProps {
    isLoadingAOP: boolean;
    aopProjects: any[];
    setShowForm: (show: boolean) => void;
    handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    formData: any;
    handleCategoryChange: (category: 'budgeted' | 'unbudgeted') => void;
    handleAOPProjectChange: (aopProjectId: string) => void;
    updateFormData: (data: any) => void;
}

export const FormCreateProposal = ({ updateFormData, setShowForm, handleSubmit, formData, handleCategoryChange, handleAOPProjectChange, isLoadingAOP, aopProjects }: FormCreateProposalProps) => {

    const { handleSmartAutoFill, isLoadingAutoFill } = useHandleSmartAutoFill(formData.attachments, updateFormData);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">New CapEx Proposal</h2>
                            <p className="text-xs text-gray-600 mt-1">
                                Fill out the form below to submit a new capital expenditure proposal
                            </p>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowForm(false)}
                            className="text-gray-400 hover:text-gray-600 h-6 w-6 p-0"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </Button>
                    </div>
                </div>

                <div className="p-4">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {formData.error && (
                            <p className="text-xs text-red-500">{formData.error}</p>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Category - Budgeted/Unbudgeted */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Category*
                                </label>
                                <select
                                    value={formData.category || 'unbudgeted'}
                                    onChange={(e) => handleCategoryChange(e.target.value as 'budgeted' | 'unbudgeted')}
                                    className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
                                    required
                                >
                                    <option value="unbudgeted">Unbudgeted</option>
                                    <option value="budgeted">Budgeted</option>
                                </select>
                            </div>

                            {/* Proposal Name - Editable dropdown when Budgeted is selected */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Proposal Name*
                                </label>
                                {formData.category === 'budgeted' ? (
                                    <select
                                        value={formData.aop_project_id || ''}
                                        onChange={(e) => handleAOPProjectChange(e.target.value)}
                                        className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs h-8"
                                        required
                                    >
                                        <option value="">Select AOP Project</option>
                                        {isLoadingAOP ? (
                                            <option value="" disabled>Loading AOP projects...</option>
                                        ) : aopProjects.length === 0 ? (
                                            <option value="" disabled>No AOP projects available</option>
                                        ) : (
                                            aopProjects.map(project => (
                                                <option key={project.id} value={project.id}>
                                                    {project.project_name} - {project.department}
                                                </option>
                                            ))
                                        )}
                                    </select>
                                ) : (
                                    <Input
                                        value={formData.project_name}
                                        onChange={(e) => updateFormData({ project_name: e.target.value })}
                                        placeholder="Enter proposal name"
                                        required
                                        className="h-8 text-xs"
                                    />
                                )}
                            </div>

                            {/* Budget Available - Show when Budgeted is selected */}
                            {formData.category === 'budgeted' && formData.aop_project_id && (
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Budget Available
                                    </label>
                                    <Input
                                        type="text"
                                        value={(() => {
                                            const selectedProject = aopProjects.find(p => p.id === formData.aop_project_id);
                                            return selectedProject ? `$${selectedProject.budget_amount.toLocaleString()}` : '';
                                        })()}
                                        readOnly
                                        className="h-8 text-xs bg-gray-50"
                                    />
                                </div>
                            )}

                            {/* Budget Requested */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Budget Requested (USD)*
                                </label>
                                <Input
                                    type="text"
                                    value={formData.amount === 0 ? '' : formData.amount.toString()}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        const cleanValue = value.replace(/[^0-9.,]/g, '');
                                        const numValue = cleanValue === '' ? 0 : parseFloat(cleanValue.replace(/,/g, ''));
                                        updateFormData({ amount: isNaN(numValue) ? 0 : numValue });
                                    }}
                                    placeholder="Enter budget amount (e.g., 100000)"
                                    required
                                    className="h-8 text-xs"
                                />
                            </div>

                            {/* ROI */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Expected ROI (%)
                                </label>
                                <Input
                                    type="number"
                                    value={formData.expected_roi ? formData.expected_roi.toString() : ''}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (value === '') {
                                            updateFormData({ expected_roi: undefined });
                                        } else {
                                            const numValue = parseFloat(value);
                                            updateFormData({ expected_roi: isNaN(numValue) ? undefined : numValue });
                                        }
                                    }}
                                    placeholder="e.g., 15"
                                    className="h-8 text-xs"
                                />
                            </div>
                        </div>

                        {/* Attachments */}
                        <AttachmentsComponent
                            attachments={formData.attachments}
                            setAttachments={(attachments: Attachment[]) => updateFormData({ attachments })}
                        />

                        {!!formData.attachments?.length && (
                            <Button variant="outline" size="sm" type="button" className="flex items-center space-x-2" onClick={handleSmartAutoFill}>

                                <Sparkle className="h-4 w-4" />
                                {isLoadingAutoFill ? (
                                    <span>Loading...</span>
                                ) : (
                                    <span>Smart Auto-fill</span>
                                )}
                            </Button>
                        )}


                        {/* Description */}
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                Description*
                            </label>
                            <Textarea
                                value={formData.description}
                                onChange={(e) => updateFormData({ description: e.target.value })}
                                placeholder="Describe the proposal in detail"
                                rows={3}
                                required
                                className="text-xs"
                            />
                        </div>

                        {/* Justification */}
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                Justification*
                            </label>
                            <Textarea
                                value={formData.business_case}
                                onChange={(e) => updateFormData({ business_case: e.target.value })}
                                placeholder="Explain the business case and benefits"
                                rows={4}
                                required
                                className="text-xs"
                            />
                        </div>

                        {/* Cost Details */}
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                Cost Details
                            </label>
                            <Textarea
                                value={formData.cost_details ? JSON.stringify(formData.cost_details, null, 2) : ''}
                                onChange={(e) => {
                                    try {
                                        const parsed = e.target.value ? JSON.parse(e.target.value) : {};
                                        updateFormData({ cost_details: parsed });
                                    } catch (error) {
                                        // Keep the raw text if JSON is invalid
                                        updateFormData({ cost_details: { raw_text: e.target.value } });
                                    }
                                }}
                                placeholder="Enter detailed cost breakdown (JSON format) or plain text"
                                rows={4}
                                className="text-xs"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Enter cost breakdown in JSON format or plain text
                            </p>
                        </div>




                        <div className="flex items-center justify-end space-x-2 pt-3 border-t border-gray-200">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setShowForm(false)}
                                className="h-8 px-3 text-xs"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 text-xs">
                                Submit Proposal
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}