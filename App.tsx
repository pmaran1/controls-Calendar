
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ChecklistManager from './components/ChecklistManager';
import SubmissionPortal from './components/SubmissionPortal';
import LocationReports from './components/LocationReports';
import { ComplianceItem, Submission, Frequency, EvidenceType } from './types';
import { INITIAL_LOCATIONS } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [items, setItems] = useState<ComplianceItem[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [locations, setLocations] = useState<string[]>(INITIAL_LOCATIONS);

  // Initial Mock Data
  useEffect(() => {
    const mockItems: ComplianceItem[] = [
      {
        id: '1',
        title: 'Fire Extinguisher Pressure Check',
        description: 'Monthly physical inspection of extinguisher gauges.',
        frequency: Frequency.MONTHLY,
        location: locations[0],
        steps: ['Check gauge is in green zone', 'Ensure safety seal is intact', 'Check for physical damage'],
        evidenceType: EvidenceType.IMAGE,
        baselineRequirement: 'Clear photo of the pressure gauge needle pointing to the green section.',
      },
      {
        id: '2',
        title: 'Server Room Temperature Log',
        description: 'Verify ambient temperature is below 22°C.',
        frequency: Frequency.MONTHLY,
        location: locations[1],
        steps: ['Read digital thermometer', 'Log the current reading'],
        evidenceType: EvidenceType.TEXT,
        baselineRequirement: 'Text evidence confirming the current temperature reading and timestamp.',
      }
    ];
    setItems(mockItems);
  }, []);

  const addItem = (item: ComplianceItem) => setItems([...items, item]);
  const updateItem = (updatedItem: ComplianceItem) => {
    setItems(items.map(item => item.id === updatedItem.id ? updatedItem : item));
  };
  const deleteItem = (id: string) => setItems(items.filter(i => i.id !== id));
  
  const addSubmission = (submission: Submission) => {
    // Only accept if approved or replace old submission
    setSubmissions(prev => {
      const filtered = prev.filter(s => s.itemId !== submission.itemId);
      return [...filtered, submission];
    });
  };

  const handleAddLocation = (newLoc: string) => {
    if (newLoc && !locations.includes(newLoc)) {
      setLocations([...locations, newLoc]);
    }
  };

  const handleUpdateLocation = (oldName: string, newName: string) => {
    if (newName && newName !== oldName && !locations.includes(newName)) {
      setLocations(prev => prev.map(loc => loc === oldName ? newName : loc));
      // Update items to point to the new location name
      setItems(prev => prev.map(item => item.location === oldName ? { ...item, location: newName } : item));
    }
  };

  const handleDeleteLocation = (locToDelete: string) => {
    if (locations.length > 1) {
      setLocations(locations.filter(l => l !== locToDelete));
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard items={items} submissions={submissions} />;
      case 'checklist':
        return (
          <ChecklistManager 
            items={items} 
            addItem={addItem} 
            updateItem={updateItem} 
            deleteItem={deleteItem} 
            locations={locations}
          />
        );
      case 'submissions':
        return <SubmissionPortal items={items} submissions={submissions} addSubmission={addSubmission} />;
      case 'reports':
        return (
          <LocationReports 
            items={items} 
            submissions={submissions} 
            locations={locations} 
            onAddLocation={handleAddLocation}
            onUpdateLocation={handleUpdateLocation}
            onDeleteLocation={handleDeleteLocation}
          />
        );
      default:
        return <Dashboard items={items} submissions={submissions} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

export default App;
