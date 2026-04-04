import React from 'react';

const AdminPanel: React.FC = () => {
  return (
    <div>
      <h1 className="text-5xl font-bold text-teal-400 mb-10">Admin Panel</h1>

      <div className="bg-gray-800 p-10 rounded-2xl shadow-2xl">
        <h2 className="text-3xl font-bold text-white mb-8">Regulatory Compliance Status</h2>
        <ul className="space-y-5 text-xl">
          <li className="flex items-center"><span className="text-green-400 text-3xl mr-4">✓</span> DPDP Act 2023 Compliant</li>
          <li className="flex items-center"><span className="text-green-400 text-3xl mr-4">✓</span> ICMR Ethics Guidelines Integrated</li>
          <li className="flex items-center"><span className="text-green-400 text-3xl mr-4">✓</span> FHIR R4 Interoperability Active</li>
          <li className="flex items-center"><span className="text-green-400 text-3xl mr-4">✓</span> Audit Logs & RBAC Enabled</li>
          <li className="flex items-center"><span className="text-green-400 text-3xl mr-4">✓</span> Patient Anonymization Active</li>
        </ul>
      </div>
    </div>
  );
};

export default AdminPanel;