/* eslint-disable */
// @ts-nocheck
'use client';

import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useCallback, useState } from 'react';

// Tipos de módulos
const MODULE_TYPES = {
  SMALL: '1/3',
  RESIZABLE: '1/3-resizable',
  FULL: '3/3'
};

// Componente para espacios de inserción
function InsertionGap({ isActive, isHorizontal = true }) {
  if (!isActive) return null;
  
  return (
    <div 
      className={`
        ${isHorizontal ? 'w-4 h-32' : 'w-full h-4 col-span-3'}
        bg-gradient-to-r from-blue-400/20 via-blue-500/40 to-blue-400/20
        border-2 border-dashed border-blue-400
        rounded-lg
        animate-pulse
        flex items-center justify-center
        ${isHorizontal ? '' : 'my-2'}
      `}
    >
      <div className={`text-blue-400 text-xs font-medium ${isHorizontal ? 'rotate-90' : ''}`}>
        {isHorizontal ? '↓' : '→'} Insertar aquí
      </div>
    </div>
  );
}

// Componente para módulos individuales
function DashboardModule({ module, onResize, isDragActive, draggedModule, insertionPreview }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: module.id,
    animateLayoutChanges: () => true,
  });

  // Calcular si este módulo debe moverse para hacer espacio
  const getSpacingTransform = () => {
    if (!isDragActive || !insertionPreview || isDragging) return null;
    
    const { targetIndex, sourceIndex } = insertionPreview;
    const currentIndex = insertionPreview.modules.findIndex(m => m.id === module.id);
    const draggedModuleWidth = draggedModule?.width || '1/3';
    
    if (currentIndex === -1) return null;
    
    // Calcular desplazamiento basado en el ancho del módulo arrastrado
    const getDisplacement = (width) => {
      switch (width) {
        case '1/3': return 110; // Ancho de 1 columna + gap
        case '2/3': return 230; // Ancho de 2 columnas + gap
        case '3/3': return 350; // Ancho de 3 columnas + gap
        default: return 110;
      }
    };
    
    const displacement = getDisplacement(draggedModuleWidth);
    
    // Si el elemento se mueve dentro de la misma fila
    if (Math.floor(sourceIndex / 3) === Math.floor(targetIndex / 3)) {
      // Movimiento horizontal
      if (targetIndex > sourceIndex) {
        // Moviendo hacia la derecha
        if (currentIndex > sourceIndex && currentIndex < targetIndex) {
          return `translateX(-${displacement}px)`;
        }
      } else {
        // Moviendo hacia la izquierda
        if (currentIndex < sourceIndex && currentIndex >= targetIndex) {
          return `translateX(${displacement}px)`;
        }
      }
    } else {
      // Movimiento entre filas diferentes
      const targetRow = Math.floor(targetIndex / 3);
      const sourceRow = Math.floor(sourceIndex / 3);
      const currentRow = Math.floor(currentIndex / 3);
      
      if (targetRow > sourceRow) {
        // Moviendo hacia abajo
        if (currentRow > sourceRow && currentRow <= targetRow) {
          if (currentRow === targetRow && currentIndex >= targetIndex) {
            return `translateX(${displacement}px)`;
          } else if (currentRow < targetRow) {
            return `translateY(-${160}px)`; // Altura de módulo + gap
          }
        }
      } else {
        // Moviendo hacia arriba
        if (currentRow < sourceRow && currentRow >= targetRow) {
          if (currentRow === targetRow && currentIndex >= targetIndex) {
            return `translateX(${displacement}px)`;
          } else if (currentRow > targetRow) {
            return `translateY(${160}px)`;
          }
        }
      }
    }
    
    return null;
  };

  const spacingTransform = getSpacingTransform();
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? transition : 'all 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : spacingTransform ? 5 : 'auto',
  };

  // Aplicar transformación de espaciado si corresponde
  if (spacingTransform && !isDragging) {
    const existingTransform = CSS.Transform.toString(transform);
    style.transform = existingTransform ? `${existingTransform} ${spacingTransform}` : spacingTransform;
  }

  const getModuleWidth = () => {
    switch (module.width) {
      case '1/3': return 'col-span-1';
      case '2/3': return 'col-span-2';
      case '3/3': return 'col-span-3';
      default: return 'col-span-1';
    }
  };

  const handleResize = () => {
    if (module.type === MODULE_TYPES.RESIZABLE) {
      const newWidth = module.width === '1/3' ? '2/3' : '1/3';
      onResize(module.id, newWidth);
    }
  };

  const isMovingForSpace = spacingTransform && !isDragging;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`
        ${getModuleWidth()}
        bg-zinc-700 rounded-lg p-4 min-h-32 
        border-2 transition-all duration-300
        cursor-grab active:cursor-grabbing
        ${isDragging ? 'border-blue-500 shadow-2xl' :
          isMovingForSpace ? 'border-purple-400 bg-purple-500/5' :
          'border-zinc-600 hover:border-zinc-500'}
        ${isMovingForSpace ? 'shadow-md' : ''}
      `}
    >
      {/* Indicador de que este módulo se está moviendo para hacer espacio */}
      {isMovingForSpace && (
        <div className="absolute -top-2 -right-2 bg-purple-500 text-white text-xs px-2 py-1 rounded-full animate-bounce">
          ↔
        </div>
      )}
      
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-white font-medium">
          Módulo {module.type === MODULE_TYPES.FULL ? 'Completo' : 
                   module.type === MODULE_TYPES.RESIZABLE ? 'Redimensionable' : 'Pequeño'}
        </h3>
        {module.type === MODULE_TYPES.RESIZABLE && (
          <button
            onClick={handleResize}
            className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {module.width === '1/3' ? '→ 2/3' : '→ 1/3'}
          </button>
        )}
      </div>
      <div className="text-zinc-300 text-sm">
        Ancho: {module.width}
      </div>
      <div className="text-zinc-400 text-xs mt-2">
        ID: {module.id}
      </div>
    </div>
  );
}

// Componente principal
export default function Page() {
  const [modules, setModules] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [overId, setOverId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Agregar nuevo módulo
  const addModule = useCallback((type) => {
    const newModule = {
      id: `module-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      width: type === MODULE_TYPES.FULL ? '3/3' : '1/3',
    };
    
    setModules(prev => [...prev, newModule]);
  }, []);

  // Redimensionar módulo
  const resizeModule = useCallback((moduleId, newWidth) => {
    setModules(prev => prev.map(module => 
      module.id === moduleId 
        ? { ...module, width: newWidth }
        : module
    ));
  }, []);

  // Calcular preview de inserción
  const getInsertionPreview = () => {
    if (!activeId || !overId) return null;
    
    const sourceIndex = modules.findIndex(m => m.id === activeId);
    const targetIndex = modules.findIndex(m => m.id === overId);
    
    if (sourceIndex === -1 || targetIndex === -1) return null;
    
    return {
      sourceIndex,
      targetIndex,
      modules
    };
  };

  // Manejadores de drag and drop
  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event) => {
    setOverId(event.over?.id || null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over?.id && over) {
      setModules((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }

    setActiveId(null);
    setOverId(null);
  };

  const activeModule = modules.find(module => module.id === activeId);
  const insertionPreview = getInsertionPreview();

  return (
    <div className="p-6 flex min-h-dvh gap-3 bg-zinc-900">
      {/* Sidebar */}
      <div className="w-64 p-3 bg-zinc-800 rounded-md">
        <h2 className="text-white text-lg font-semibold mb-4">Agregar Módulos</h2>
        
        <div className="space-y-3">
          <button
            onClick={() => addModule(MODULE_TYPES.SMALL)}
            className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            + Módulo 1/3
          </button>
          
          <button
            onClick={() => addModule(MODULE_TYPES.RESIZABLE)}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            + Módulo 1/3 Resize
          </button>
          
          <button
            onClick={() => addModule(MODULE_TYPES.FULL)}
            className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            + Módulo 3/3
          </button>
        </div>

        {/* Estado del array */}
        <div className="mt-6">
          <h3 className="text-white text-sm font-medium mb-2">Estado del Array:</h3>
          <div className="bg-zinc-900 p-2 rounded text-xs text-zinc-300 max-h-40 overflow-y-auto">
            {modules.length === 0 ? (
              <div className="text-zinc-500">Sin módulos</div>
            ) : (
              modules.map((module, index) => (
                <div key={module.id} className="mb-1">
                  {index}: {module.type} ({module.width})
                </div>
              ))
            )}
          </div>
        </div>

        {/* Información del preview */}
        {insertionPreview && (
          <div className="mt-4 p-2 bg-zinc-900 rounded text-xs">
            <div className="text-purple-400 font-medium">Preview Activo:</div>
            <div className="text-zinc-300">
              Desde: {insertionPreview.sourceIndex} → Hacia: {insertionPreview.targetIndex}
            </div>
          </div>
        )}

        {/* Controles adicionales */}
        {modules.length > 0 && (
          <div className="mt-4">
            <button
              onClick={() => setModules([])}
              className="w-full px-3 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
            >
              Limpiar Todo
            </button>
          </div>
        )}
      </div>

      {/* Dashboard */}
      <div className="flex-1 p-3 bg-zinc-800 rounded-md">
        <h2 className="text-white text-lg font-semibold mb-4">Dashboard</h2>
        
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-3 gap-4 auto-rows-min">
            <SortableContext 
              items={modules.map(m => m.id)} 
              strategy={verticalListSortingStrategy}
            >
              {modules.map((module) => (
                <DashboardModule
                  key={module.id}
                  module={module}
                  onResize={resizeModule}
                  isDragActive={!!activeId}
                  draggedModule={activeModule}
                  insertionPreview={insertionPreview}
                />
              ))}
            </SortableContext>
          </div>

          <DragOverlay>
            {activeModule ? (
              <div className={`
                bg-zinc-700/90 rounded-lg p-4 min-h-32 
                border-2 border-blue-500
                opacity-90 transform rotate-2 shadow-2xl
                ${activeModule.width === '1/3' ? 'w-32' : 
                  activeModule.width === '2/3' ? 'w-64' : 'w-96'}
              `}>
                <h3 className="text-white font-medium">
                  Módulo {activeModule.type === MODULE_TYPES.FULL ? 'Completo' : 
                           activeModule.type === MODULE_TYPES.RESIZABLE ? 'Redimensionable' : 'Pequeño'}
                </h3>
                <div className="text-zinc-300 text-sm">
                  Ancho: {activeModule.width}
                </div>
                <div className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                  Arrastrando
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        {modules.length === 0 && (
          <div className="text-center text-zinc-500 mt-12">
            <div className="text-4xl mb-4">📱</div>
            <p>Agrega módulos desde el sidebar para comenzar</p>
          </div>
        )}
      </div>
    </div>
  );
}