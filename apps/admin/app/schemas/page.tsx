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
import { Layout } from '../../components/layout';
import { API_CONFIG, apiRequest } from '../../../../lib/api';
import { useToast } from '../../../../lib/toast-context';
import { ProtectedRoute } from '../../../../components/ProtectedRoute';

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

  if (loading) {
    return <div className="p-6">Loading schemas...</div>;
  }

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-6">
        {/* Error Display */}
        {/* Remove the error box from the UI (the toast will handle it) */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Schema Management</h1>
            <p className="text-muted-foreground">Manage upload schemas for file validation</p>
          </div>
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Schema
          </Button>
        </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="module-filter">Filter by Module</Label>
              <Select value={selectedModule} onValueChange={setSelectedModule}>
                <SelectTrigger>
                  <SelectValue placeholder="All modules" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All modules</SelectItem>
                  {modules.map(module => (
                    <SelectItem key={module} value={module}>
                      {module.toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Schema List */}
      <div className="grid gap-4">
        {schemas.map(schema => (
          <Card key={schema.schema_key}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {schema.name}
                    <Badge variant="secondary">{schema.module}</Badge>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {schema.description}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleExportSchema(schema.schema_key)}>
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleDeleteSchema(schema.schema_key)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 text-sm">
                <div>
                  <span className="font-medium">Fields:</span> {schema.fields_count}
                </div>
                <div>
                  <span className="font-medium">Required:</span> {schema.required_fields_count}
                </div>
                <div>
                  <span className="font-medium">Optional:</span> {schema.optional_fields_count}
                </div>
                <div>
                  <span className="font-medium">Purpose:</span> {schema.upload_purpose}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Schema Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Create New Schema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Schema Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., expense_upload"
                  />
                </div>
                <div>
                  <Label htmlFor="module">Module</Label>
                  <Select value={formData.module} onValueChange={(value) => setFormData(prev => ({ ...prev, module: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select module" />
                    </SelectTrigger>
                    <SelectContent>
                      {modules.map(module => (
                        <SelectItem key={module} value={module}>
                          {module.toUpperCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the purpose of this schema"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="upload_purpose">Upload Purpose</Label>
                  <Input
                    id="upload_purpose"
                    value={formData.upload_purpose}
                    onChange={(e) => setFormData(prev => ({ ...prev, upload_purpose: e.target.value }))}
                    placeholder="e.g., expense_upload"
                  />
                </div>
                <div>
                  <Label htmlFor="max_file_size">Max File Size (MB)</Label>
                  <Input
                    id="max_file_size"
                    type="number"
                    value={formData.max_file_size_mb}
                    onChange={(e) => setFormData(prev => ({ ...prev, max_file_size_mb: parseInt(e.target.value) }))}
                  />
                </div>
              </div>

              <Separator />

              {/* Fields */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <Label>Fields</Label>
                  <Button variant="outline" size="sm" onClick={addField}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Field
                  </Button>
                </div>

                <div className="space-y-4">
                  {Object.entries(formData.fields).map(([fieldName, field]) => (
                    <Card key={fieldName}>
                      <CardContent className="pt-4">
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="font-medium">{fieldName}</h4>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => removeField(fieldName)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Type</Label>
                            <Select 
                              value={field.type} 
                              onValueChange={(value) => updateField(fieldName, { type: value })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {fieldTypes.map(type => (
                                  <SelectItem key={type.value} value={type.value}>
                                    {type.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Required</Label>
                            <Select 
                              value={field.required.toString()} 
                              onValueChange={(value) => updateField(fieldName, { required: value === 'true' })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="true">Yes</SelectItem>
                                <SelectItem value="false">No</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="mt-4">
                          <Label>Description</Label>
                          <Input
                            value={field.description}
                            onChange={(e) => updateField(fieldName, { description: e.target.value })}
                            placeholder="Field description"
                          />
                        </div>

                        {field.type === 'enum' && (
                          <div className="mt-4">
                            <Label>Enum Values (comma-separated)</Label>
                            <Input
                              value={field.enum_values?.join(', ') || ''}
                              onChange={(e) => updateField(fieldName, { 
                                enum_values: e.target.value.split(',').map(v => v.trim()) 
                              })}
                              placeholder="value1, value2, value3"
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Actions */}
              <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateSchema}>
                  Create Schema
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      </div>
    </Layout>
  </ProtectedRoute>
  );
} 