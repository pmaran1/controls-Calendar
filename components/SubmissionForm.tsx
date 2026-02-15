
import React, { useState } from 'react';
import { ComplianceItem, SubmissionStatus, EvidenceType } from '../types';
import { validateEvidence } from '../services/geminiService';
import { Upload, Camera, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface SubmissionFormProps {
  item: ComplianceItem;
  onSuccess: (status: SubmissionStatus, feedback: string, evidenceData: string) => void;
}

const SubmissionForm: React.FC<SubmissionFormProps> = ({ item, onSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [textEvidence, setTextEvidence] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmission = async () => {
    setIsValidating(true);
    setError(null);

    let submissionData = '';
    if (item.evidenceType === EvidenceType.IMAGE) {
      if (!preview) {
        setError("Please upload an image.");
        setIsValidating(false);
        return;
      }
      submissionData = preview;
    } else {
      if (!textEvidence.trim()) {
        setError("Please provide text evidence.");
        setIsValidating(false);
        return;
      }
      submissionData = textEvidence;
    }

    try {
      const result = await validateEvidence(
        item.baselineRequirement,
        item.evidenceType,
        submissionData,
        item.steps
      );

      if (result.matches) {
        onSuccess(SubmissionStatus.AWAITING_APPROVAL, result.reason, submissionData);
      } else {
        setError(result.reason);
      }
    } catch (err) {
      setError("AI validation service is currently unavailable.");
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6">
        <h5 className="font-bold text-indigo-900 mb-2">Instructions:</h5>
        <ul className="space-y-2">
          {item.steps.map((step, idx) => (
            <li key={idx} className="flex gap-2 text-indigo-800 text-sm">
              <span className="font-bold">{idx + 1}.</span> {step}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        <label className="text-sm font-semibold text-slate-700">
          Upload {item.evidenceType === EvidenceType.IMAGE ? 'Image' : 'Text'} Evidence
        </label>
        
        {item.evidenceType === EvidenceType.IMAGE ? (
          <div className="space-y-4">
            <div className={`border-2 border-dashed ${preview ? 'border-indigo-400' : 'border-slate-300'} rounded-2xl p-8 flex flex-col items-center justify-center transition-all bg-white relative overflow-hidden group`}>
              {preview ? (
                <div className="absolute inset-0 z-0">
                  <img src={preview} alt="Preview" className="w-full h-full object-cover opacity-20" />
                </div>
              ) : null}
              
              <div className="relative z-10 text-center">
                {preview ? (
                  <CheckCircle2 size={48} className="text-indigo-600 mx-auto mb-2" />
                ) : (
                  <Camera size={48} className="text-slate-300 mx-auto mb-2 group-hover:text-indigo-400" />
                )}
                <p className="text-slate-500 text-sm mb-4">Click to upload or drag image here</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                {preview && <button onClick={() => setPreview(null)} className="text-rose-500 text-xs font-bold uppercase hover:underline">Change Image</button>}
              </div>
            </div>
            {preview && <img src={preview} alt="Upload Preview" className="w-full max-h-64 object-contain rounded-xl border border-slate-200" />}
          </div>
        ) : (
          <textarea
            className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none min-h-[150px]"
            placeholder="Write down the evidence details as required by the steps..."
            value={textEvidence}
            onChange={(e) => setTextEvidence(e.target.value)}
          />
        )}

        {error && (
          <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl flex gap-3 text-rose-700">
            <AlertCircle className="flex-shrink-0" size={20} />
            <div className="text-sm">
              <p className="font-bold">Evidence Rejected</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        <button
          onClick={handleSubmission}
          disabled={isValidating}
          className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold transition-all ${
            isValidating 
              ? 'bg-slate-100 text-slate-400' 
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'
          }`}
        >
          {isValidating ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              AI is validating your evidence...
            </>
          ) : (
            <>
              <Upload size={20} />
              Submit & Validate Compliance
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SubmissionForm;
