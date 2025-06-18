/**
 * Connection Selector Component
 * 
 * Allows users to select which database connection to use for a widget.
 * Provides fallback to default connection and handles connection status.
 */

"use client";

import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Connection } from '@/types/dashboard/shared';
import React from 'react';

interface ConnectionSelectorProps {
  connections: Connection[];
  selectedConnectionId?: string;
  onConnectionChange: (connectionId: string) => void;
  showDefault?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

/**
 * Get status color for connection badge
 */
function getStatusColor(status: Connection['status']): string {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800 hover:bg-green-200';
    case 'inactive':
      return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
    case 'error':
      return 'bg-red-100 text-red-800 hover:bg-red-200';
    default:
      return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
  }
}

/**
 * Get status icon for connection
 */
function getStatusIcon(status: Connection['status']): string {
  switch (status) {
    case 'active':
      return '🟢';
    case 'inactive':
      return '🟡';
    case 'error':
      return '🔴';
    default:
      return '⚪';
  }
}

export function ConnectionSelector({
  connections,
  selectedConnectionId,
  onConnectionChange,
  showDefault = true,
  disabled = false,
  placeholder = "Select connection..."
}: ConnectionSelectorProps) {
  
  // Handle case where no connections are available
  if (!connections || connections.length === 0) {
    if (showDefault) {
      return (
        <Select 
          value="default" 
          onValueChange={onConnectionChange}
          disabled={disabled}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="🟢 Default Database" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default">
              <div className="flex items-center gap-2">
                <span>🟢</span>
                <span>Default Database</span>
                <Badge variant="secondary" className="ml-auto">
                  Legacy
                </Badge>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      );
    }
    
    return (
      <div className="text-sm text-gray-500 p-2 border border-dashed rounded">
        No connections available
      </div>
    );
  }

  // Get default connection if none selected
  const defaultConnection = connections.find(conn => conn.isDefault) || connections[0];
  const currentValue = selectedConnectionId || defaultConnection?.id || 'default';

  return (
    <div className="space-y-2">
      <Select 
        value={currentValue} 
        onValueChange={onConnectionChange}
        disabled={disabled}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {/* Default option for backward compatibility */}
          {showDefault && (
            <SelectItem value="default">
              <div className="flex items-center gap-2">
                <span>🟢</span>
                <span>Default Database</span>
                <Badge variant="secondary" className="ml-auto">
                  Legacy
                </Badge>
              </div>
            </SelectItem>
          )}
          
          {/* Actual connections */}
          {connections.map((connection) => (
            <SelectItem key={connection.id} value={connection.id}>
              <div className="flex items-center gap-2 w-full">
                <span>{getStatusIcon(connection.status)}</span>
                <span className="font-medium">{connection.name}</span>
                <span className="text-xs text-gray-500 capitalize">
                  ({connection.type})
                </span>
                {connection.isDefault && (
                  <Badge variant="outline" className="ml-auto">
                    Default
                  </Badge>
                )}
                {connection.status !== 'active' && (
                  <Badge 
                    variant="secondary" 
                    className={`ml-auto ${getStatusColor(connection.status)}`}
                  >
                    {connection.status}
                  </Badge>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      {/* Connection status info */}
      {selectedConnectionId && selectedConnectionId !== 'default' && (
        <div className="text-xs text-gray-500">
          {(() => {
            const selectedConn = connections.find(c => c.id === selectedConnectionId);
            if (!selectedConn) return null;
            
            return (
              <div className="flex items-center gap-1">
                <span>{getStatusIcon(selectedConn.status)}</span>
                <span>
                  {selectedConn.status === 'active' 
                    ? `Connected to ${selectedConn.name}`
                    : `${selectedConn.name} is ${selectedConn.status}`
                  }
                </span>
                {selectedConn.lastIntrospectionAt && (
                  <span>
                    • Last updated {new Date(selectedConn.lastIntrospectionAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

/**
 * Hook for managing connection selection in components
 */
export function useConnectionSelection(
  initialConnectionId?: string,
  connections: Connection[] = []
) {
  const [selectedConnectionId, setSelectedConnectionId] = React.useState<string | undefined>(
    initialConnectionId
  );

  // Auto-select default connection if none selected
  React.useEffect(() => {
    if (!selectedConnectionId && connections.length > 0) {
      const defaultConnection = connections.find(conn => conn.isDefault) || connections[0];
      if (defaultConnection) {
        setSelectedConnectionId(defaultConnection.id);
      }
    }
  }, [selectedConnectionId, connections]);

  const selectedConnection = connections.find(conn => conn.id === selectedConnectionId);
  
  return {
    selectedConnectionId,
    selectedConnection,
    setSelectedConnectionId,
    hasMultipleConnections: connections.length > 1,
    activeConnections: connections.filter(conn => conn.status === 'active'),
  };
}
