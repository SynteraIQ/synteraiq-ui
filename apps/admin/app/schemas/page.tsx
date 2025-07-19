'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../packages/ui-kit/components/card';
import { Button } from '../../../../packages/ui-kit/components/button';
import { Input } from '../../../../packages/ui-kit/components/input';
import { Label } from '../../../../packages/ui-kit/components/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../../packages/ui-kit/components/select';
import { Textarea } from '../../../../packages/ui-kit/components/textarea';
import { Badge } from '../../../../packages/ui-kit/components/badge';
import { Separator } from '../../../../packages/ui-kit/components/separator';
import { Plus, Edit, Trash2, Download, Upload, Eye, Settings } from 'lucide-react';

interface Schema {
  schema_key: string;
  name: string;
  module: string;
  upload_purpose: string;
  description: string;
  fields_count: number;
  required_fields_count: number;
  optional_fields_count: number;
}

interface FieldType {
  value: string;
  name: string;
}

interface ValidationRule {
  value: string;
  name: string;
}

export default function SchemaManagementPage() {
  const [schemas, setSchemas] = useState<Schema[]>([]);
  const [selectedModule, setSelectedModule] = useState<string>('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingSchema, setEditingSchema] = useState<Schema | null>(null);
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>([]);
  const [validationRules, setValidationRules] = useState<ValidationRule[]>([]);
  const [modules, setModules] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    module: '',
    description: '',
    upload_purpose: 'general',
    allowed_file_types: ['.xlsx', '.csv'],
    max_file_size_mb: 10,
    fields: {} as Record<string, any>,
    required_fields: [] as string[],
    optional_fields: [] as string[]
  });

  useEffect(() => {
    fetchSchemas();
    fetchFieldTypes();
    fetchValidationRules();
    fetchModules();
  }, [selectedModule]);

  const fetchSchemas = async () => {
    try {
      const params = selectedModule ? { module: selectedModule } : undefined;
      const response = await apiRequest(API_CONFIG.ENDPOINTS.ADMIN.SCHEMAS, {}, params, showToast);
      const data = await response.json();
      setSchemas(data);
    } catch (error) {
      console.error('Failed to fetch schemas:', error);
      setError('Failed to fetch schemas. Please try again later.');
      showToast({ type: 'error', message: 'Failed to fetch schemas. Please try again later.' });
    } finally {
      setLoading(false);
    }
  };

  const fetchFieldTypes = async () => {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.ADMIN.FIELD_TYPES);
      const data = await response.json();
      setFieldTypes(data);
    } catch (error) {
      console.error('Failed to fetch field types:', error);
      setError('Failed to fetch field types. Please try again later.');
      showToast({ type: 'error', message: 'Failed to fetch field types. Please try again later.' });
    }
  };

  const fetchValidationRules = async () => {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.ADMIN.VALIDATION_RULES);
      const data = await response.json();
      setValidationRules(data);
    } catch (error) {
      console.error('Failed to fetch validation rules:', error);
      setError('Failed to fetch validation rules. Please try again later.');
      showToast({ type: 'error', message: 'Failed to fetch validation rules. Please try again later.' });
    }
  };

  const fetchModules = async () => {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.ADMIN.MODULES);
      const data = await response.json();
      setModules(data);
    } catch (error) {
      console.error('Failed to fetch modules:', error);
      setError('Failed to fetch modules. Please try again later.');
      showToast({ type: 'error', message: 'Failed to fetch modules. Please try again later.' });
    }
  };

  const handleCreateSchema = async () => {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.ADMIN.SCHEMAS, {
        method: 'POST',
        body: JSON.stringify(formData)
      }, undefined, showToast);

      if (response.ok) {
        setShowCreateForm(false);
        resetForm();
        fetchSchemas();
        showToast({ type: 'success', message: 'Schema created successfully!' });
      } else {
        const error = await response.json();
        const errorMessage = error.detail || 'Failed to create schema';
        showToast({ type: 'error', message: errorMessage });
      }
    } catch (error) {
      console.error('Failed to create schema:', error);
      showToast({ type: 'error', message: 'Failed to create schema. Please try again later.' });
    }
  };

  const handleDeleteSchema = async (schemaKey: string) => {
    if (!confirm('Are you sure you want to delete this schema?')) return;

    try {
      const response = await apiRequest(`${API_CONFIG.ENDPOINTS.ADMIN.SCHEMAS}/${schemaKey}`, {
        method: 'DELETE'
      }, undefined, showToast);

      if (response.ok) {
        fetchSchemas();
        showToast({ type: 'success', message: 'Schema deleted successfully!' });
      } else {
        const error = await response.json();
        const errorMessage = error.detail || 'Failed to delete schema';
        showToast({ type: 'error', message: errorMessage });
      }
    } catch (error) {
      console.error('Failed to delete schema:', error);
      showToast({ type: 'error', message: 'Failed to delete schema. Please try again later.' });
    }
  };

  const handleExportSchema = async (schemaKey: string) => {
    try {
      const response = await apiRequest(`${API_CONFIG.ENDPOINTS.ADMIN.SCHEMAS}/${schemaKey}/export`, {
        method: 'POST'
      }, undefined, showToast);

      if (response.ok) {
        const data = await response.json();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${schemaKey}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast({ type: 'success', message: 'Schema exported successfully!' });
      } else {
        const error = await response.json();
        const errorMessage = error.detail || 'Failed to export schema';
        showToast({ type: 'error', message: errorMessage });
      }
    } catch (error) {
      console.error('Failed to export schema:', error);
      showToast({ type: 'error', message: 'Failed to export schema. Please try again later.' });
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      module: '',
      description: '',
      upload_purpose: 'general',
      allowed_file_types: ['.xlsx', '.csv'],
      max_file_size_mb: 10,
      fields: {},
      required_fields: [],
      optional_fields: []
    });
  };

  const addField = () => {
    const fieldName = prompt('Enter field name:');
    if (!fieldName) return;

    setFormData(prev => ({
      ...prev,
      fields: {
        ...prev.fields,
        [fieldName]: {
          type: 'string',
          required: false,
          description: '',
          example: '',
          validation_rules: {}
        }
      }
    }));
  };

  const removeField = (fieldName: string) => {
    setFormData(prev => {
      const newFields = { ...prev.fields };
      delete newFields[fieldName];
      return {
        ...prev,
        fields: newFields,
        required_fields: prev.required_fields.filter(f => f !== fieldName),
        optional_fields: prev.optional_fields.filter(f => f !== fieldName)
      };
    });
  };

  const updateField = (fieldName: string, updates: any) => {
    setFormData(prev => ({
      ...prev,
      fields: {
        ...prev.fields,
        [fieldName]: { ...prev.fields[fieldName], ...updates }
      }
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Schema Management</h1>
          <p className="text-sm text-gray-600">Create and manage data schemas for file uploads</p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg p-3 shadow-sm border mb-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex gap-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="module-filter" className="text-xs font-medium text-gray-700">Module:</Label>
                <Select value={selectedModule} onValueChange={setSelectedModule}>
                  <SelectTrigger className="w-32 h-8 text-xs">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Modules</SelectItem>
                    {modules.map((module) => (
                      <SelectItem key={module} value={module}>{module}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button 
              onClick={() => setShowCreateForm(true)}
              className="h-8 px-3 text-xs"
            >
              <Plus className="w-3 h-3 mr-1" />
              Create Schema
            </Button>
          </div>
        </div>

        {/* Schemas Grid */}
        {loading ? (
          <div className="bg-white rounded-lg p-6 shadow-sm border text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
            <p className="text-sm text-gray-600">Loading schemas...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {schemas.map((schema) => (
              <Card key={schema.schema_key} className="bg-white border border-gray-200 shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-sm font-semibold text-gray-900 mb-1">
                        {schema.name}
                      </CardTitle>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          {schema.module}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {schema.upload_purpose}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleExportSchema(schema.schema_key)}
                        className="h-6 w-6 p-0"
                      >
                        <Download className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingSchema(schema)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteSchema(schema.schema_key)}
                        className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                    {schema.description}
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600">Fields:</span>
                      <span className="font-medium">{schema.fields_count}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600">Required:</span>
                      <span className="font-medium text-green-600">{schema.required_fields_count}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600">Optional:</span>
                      <span className="font-medium text-blue-600">{schema.optional_fields_count}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Create/Edit Schema Modal */}
        {(showCreateForm || editingSchema) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingSchema ? 'Edit Schema' : 'Create New Schema'}
                </h2>
              </div>
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="name" className="text-xs font-medium text-gray-700">Schema Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="h-8 text-sm"
                      placeholder="Enter schema name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="module" className="text-xs font-medium text-gray-700">Module</Label>
                    <Select value={formData.module} onValueChange={(value) => setFormData({...formData, module: value})}>
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue placeholder="Select module" />
                      </SelectTrigger>
                      <SelectContent>
                        {modules.map((module) => (
                          <SelectItem key={module} value={module}>{module}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="description" className="text-xs font-medium text-gray-700">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="text-sm"
                    placeholder="Enter schema description"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="upload_purpose" className="text-xs font-medium text-gray-700">Upload Purpose</Label>
                  <Select value={formData.upload_purpose} onValueChange={(value) => setFormData({...formData, upload_purpose: value})}>
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="aop">AOP Upload</SelectItem>
                      <SelectItem value="capex">CapEx Analysis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-900">Schema Fields</h3>
                    <Button onClick={addField} size="sm" className="h-6 px-2 text-xs">
                      <Plus className="w-3 h-3 mr-1" />
                      Add Field
                    </Button>
                  </div>
                  
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {Object.entries(formData.fields).map(([fieldName, field]) => (
                      <div key={fieldName} className="border border-gray-200 rounded-md p-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
                          <Input
                            value={fieldName}
                            onChange={(e) => updateField(fieldName, { name: e.target.value })}
                            className="h-7 text-xs"
                            placeholder="Field name"
                          />
                          <Select value={field.type} onValueChange={(value) => updateField(fieldName, { type: value })}>
                            <SelectTrigger className="h-7 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {fieldTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value}>{type.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Select value={field.validation} onValueChange={(value) => updateField(fieldName, { validation: value })}>
                            <SelectTrigger className="h-7 text-xs">
                              <SelectValue placeholder="Validation" />
                            </SelectTrigger>
                            <SelectContent>
                              {validationRules.map((rule) => (
                                <SelectItem key={rule.value} value={rule.value}>{rule.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex gap-2">
                            <Button
                              variant={formData.required_fields.includes(fieldName) ? "default" : "outline"}
                              size="sm"
                              onClick={() => {
                                const newRequired = formData.required_fields.includes(fieldName)
                                  ? formData.required_fields.filter(f => f !== fieldName)
                                  : [...formData.required_fields, fieldName];
                                setFormData({...formData, required_fields: newRequired});
                              }}
                              className="h-6 px-2 text-xs"
                            >
                              Required
                            </Button>
                            <Button
                              variant={formData.optional_fields.includes(fieldName) ? "default" : "outline"}
                              size="sm"
                              onClick={() => {
                                const newOptional = formData.optional_fields.includes(fieldName)
                                  ? formData.optional_fields.filter(f => f !== fieldName)
                                  : [...formData.optional_fields, fieldName];
                                setFormData({...formData, optional_fields: newOptional});
                              }}
                              className="h-6 px-2 text-xs"
                            >
                              Optional
                            </Button>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeField(fieldName)}
                            className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-4 border-t border-gray-200 flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowCreateForm(false);
                    setEditingSchema(null);
                    resetForm();
                  }}
                  className="h-8 px-3 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateSchema}
                  className="h-8 px-3 text-xs"
                >
                  {editingSchema ? 'Update Schema' : 'Create Schema'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 