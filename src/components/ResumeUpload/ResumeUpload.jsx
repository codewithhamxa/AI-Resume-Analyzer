import { useDropzone } from 'react-dropzone';
import { AlertCircle, FileUp, Loader2, RotateCcw, Sparkles } from 'lucide-react';

export default function ResumeUpload({
  onFileAccepted,
  onLoadSample,
  onReset,
  isParsing,
  error,
  fileName,
}) {
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 8 * 1024 * 1024,
    disabled: isParsing,
    onDropAccepted: ([file]) => onFileAccepted(file),
  });

  const validationError = fileRejections[0]?.errors?.[0]?.message;

  return (
    <section className="dashboard-card p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="muted-label">Resume Upload</p>
          <h2 className="section-title mt-1">Parse PDF or DOCX resumes</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <Sparkles size={16} />
            Load sample
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </div>

      <div
        {...getRootProps()}
        className={`mt-5 flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition ${
          isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-slate-250 bg-slate-50/80 hover:border-blue-300 hover:bg-blue-50/60'
        } ${isParsing ? 'pointer-events-none opacity-80' : ''}`}
      >
        <input {...getInputProps()} />
        <div className="grid h-14 w-14 place-items-center rounded-lg bg-white text-blue-700 shadow-sm">
          {isParsing ? <Loader2 className="animate-spin" size={26} /> : <FileUp size={28} />}
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-950">
          {isParsing ? 'Extracting resume text...' : 'Drop resume here or click to browse'}
        </h3>
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
          Supports PDF and DOCX files up to 8 MB. Parsing happens locally in your browser.
        </p>
        {fileName && <p className="mt-3 text-sm font-semibold text-blue-700">{fileName}</p>}
      </div>

      {(error || validationError) && (
        <div className="mt-4 flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 shrink-0" size={16} />
          <span>{error || validationError}</span>
        </div>
      )}
    </section>
  );
}
