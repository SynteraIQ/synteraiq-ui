'use client';

import React from 'react';
import { useAuth } from '@/src/providers/AuthContext';
import { LogoutButton, LogoutMenuItem, EmergencyLogout } from './LogoutButton';

export function LogoutTest() {
  const { 
    user, 
    azureUser, 
    isAzureAuthenticated, 
    isBackendAuthenticated,
    logout,
    silentLogout 
  } = useAuth();

  return (
    <div className="p-4 border rounded-lg bg-gray-50 m-4">
      <h3 className="text-lg font-semibold mb-4">Logout Test Component</h3>
      
      {/* Authentication Status */}
      <div className="mb-4 p-3 bg-white rounded border">
        <h4 className="font-semibold mb-2">Authentication Status:</h4>
        <div className="space-y-1 text-sm">
          <p><strong>Azure Authenticated:</strong> {isAzureAuthenticated ? '✅ Yes' : '❌ No'}</p>
          <p><strong>Backend Authenticated:</strong> {isBackendAuthenticated ? '✅ Yes' : '❌ No'}</p>
          <p><strong>Regular User:</strong> {user ? `${user.first_name} ${user.last_name} (${user.email})` : 'None'}</p>
          <p><strong>Azure User:</strong> {azureUser ? `${azureUser.name} (${azureUser.email})` : 'None'}</p>
          {azureUser && (
            <p><strong>Azure Registration Status:</strong> {azureUser.isRegistered ? '✅ Registered' : '⚠️ Not Registered'}</p>
          )}
        </div>
      </div>

      {/* Logout Options */}
      <div className="mb-4">
        <h4 className="font-semibold mb-3">Logout Options:</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Standard Logout Buttons */}
          <div className="space-y-2">
            <h5 className="text-sm font-medium text-gray-700">Standard Logout:</h5>
            <LogoutButton 
              variant="default" 
              showText={true} 
              showIcon={true}
              className="w-full"
            />
            <LogoutButton 
              variant="outline" 
              showText={true} 
              showIcon={true}
              className="w-full"
            />
          </div>

          {/* Silent Logout Buttons */}
          <div className="space-y-2">
            <h5 className="text-sm font-medium text-gray-700">Silent Logout (No Azure Redirect):</h5>
            <LogoutButton 
              variant="secondary" 
              showText={true} 
              showIcon={true}
              silent={true}
              className="w-full"
            />
          </div>
        </div>

        {/* Menu Item Example */}
        <div className="mt-4">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Menu Item Style:</h5>
          <div className="border rounded bg-white">
            <LogoutMenuItem />
            <LogoutMenuItem silent={true} />
          </div>
        </div>

        {/* Emergency Logout */}
        <div className="mt-4">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Emergency Logout:</h5>
          <EmergencyLogout />
          <p className="text-xs text-gray-500 mt-1">
            Use this if normal logout fails. Clears all storage and cookies.
          </p>
        </div>
      </div>

      {/* Manual Logout Functions */}
      <div className="mb-4">
        <h4 className="font-semibold mb-3">Manual Logout Functions:</h4>
        <div className="space-x-2">
          <button
            onClick={logout}
            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
          >
            Call logout()
          </button>
          <button
            onClick={silentLogout}
            className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
          >
            Call silentLogout()
          </button>
        </div>
      </div>

      {/* Logout Flow Explanation */}
      <div className="p-3 bg-blue-50 border border-blue-200 rounded">
        <h4 className="font-semibold text-blue-800 mb-2">Logout Flow Explanation:</h4>
        <div className="text-sm text-blue-700 space-y-1">
          <p><strong>Standard Logout:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>Calls backend logout endpoint</li>
            <li>Clears all local storage and cookies</li>
            <li>If Azure user: Redirects to Azure logout (signs out of Microsoft)</li>
            <li>If regular user: Redirects to signin page</li>
          </ul>
          
          <p className="mt-2"><strong>Silent Logout:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>Calls backend logout endpoint</li>
            <li>Clears all local storage and cookies</li>
            <li>Does NOT redirect to Azure logout</li>
            <li>Manually redirects to signin page</li>
            <li>Useful for session expiry or when Azure logout is not desired</li>
          </ul>
          
          <p className="mt-2"><strong>Emergency Logout:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>Clears ALL localStorage and sessionStorage</li>
            <li>Clears ALL cookies</li>
            <li>Forces redirect to signin page</li>
            <li>Use when normal logout fails</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
