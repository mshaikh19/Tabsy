import { useState, useRef, useCallback } from "react";
import Papa from "papaparse";

const REQUIRED_HEADERS = ["Name"];
const OPTIONAL_HEADERS = ["Phone", "Email"];

export default function CSVImport({ onImport, onClose }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState([]);
  const [importing, setImporting] = useState(false);
  const [parsedCount, setParsedCount] = useState(0);
  const fileInputRef = useRef(null);

  const handleFileChange = useCallback((e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith(".csv")) {
      setErrors(["Please select a CSV file"]);
      return;
    }

    setFile(selectedFile);
    setErrors([]);
    parseCSV(selectedFile);
  }, []);

  const parseCSV = (csvFile) => {
    Papa.parse(csvFile, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        const parseErrors = results.errors.map((e) => `Row ${e.row}: ${e.message}`);
        if (parseErrors.length > 0) {
          setErrors(parseErrors);
        }

        const headers = results.meta.fields || [];
        const missingRequired = REQUIRED_HEADERS.filter((h) => !headers.includes(h));
        if (missingRequired.length > 0) {
          setErrors((prev) => [...prev, `Missing required columns: ${missingRequired.join(", ")}`]);
        }

        const validRows = results.data
          .filter((row) => row.Name?.trim())
          .map((row, idx) => ({
            name: row.Name.trim(),
            phone: row.Phone?.trim() || null,
            email: row.Email?.trim().toLowerCase() || null,
            source: "csv",
          }));

        setPreview(validRows);
        setParsedCount(validRows.length);
      },
      error: (err) => {
        setErrors([`Failed to parse CSV: ${err.message}`]);
      },
    });
  };

  const handleImport = async () => {
    if (!preview || preview.length === 0) return;

    setImporting(true);
    try {
      await onImport(preview);
      if (onClose) onClose();
    } catch (err) {
      setErrors([err.message || "Import failed"]);
    } finally {
      setImporting(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
    setErrors([]);
    setParsedCount(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (!file && !preview) {
    return (
      <div className="p-6 rounded-2xl bg-surface-container-low border-2 border-dashed border-surface-container-high text-center">
        <span className="material-symbols-outlined text-[40px] text-outline mb-3 block">upload_file</span>
        <p className="font-body-md text-on-surface mb-1">Upload CSV File</p>
        <p className="text-sm text-outline mb-4">Columns: Name (required), Phone, Email</p>
        <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-container text-on-primary-container font-semibold hover:bg-primary hover:text-on-primary transition-colors">
          <span className="material-symbols-outlined text-[20px]">cloud_upload</span>
          Choose File
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
        <p className="text-xs text-outline mt-3">Max 1000 contacts per import</p>
      </div>
    );
  }

  if (errors.length > 0 && !preview) {
    return (
      <div className="p-4 rounded-2xl bg-tertiary-fixed/20 text-tertiary">
        <h4 className="font-semibold mb-2">Import Errors</h4>
        <ul className="list-disc list-inside space-y-1 text-sm">
          {errors.map((err, i) => (
            <li key={i}>{err}</li>
          ))}
        </ul>
        <button
          className="mt-3 px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface text-sm font-medium hover:bg-surface-container transition-colors"
          onClick={removeFile}
        >
          Try Another File
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-[24px] text-primary">description</span>
          <div>
            <p className="font-body-md font-bold text-on-surface">{file?.name}</p>
            <p className="text-sm text-outline">{parsedCount} valid contacts ready to import</p>
          </div>
        </div>
        <button
          className="p-2 rounded-lg bg-surface-container-lowest text-outline hover:text-error hover:bg-tertiary-fixed/20 transition-colors"
          onClick={removeFile}
          aria-label="Remove file"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>

      {errors.length > 0 && (
        <div className="p-3 rounded-xl bg-tertiary-fixed/20 text-tertiary text-sm">
          <h4 className="font-semibold mb-1">Warnings</h4>
          <ul className="list-disc list-inside space-y-1 max-h-24 overflow-y-auto">
            {errors.slice(0, 5).map((err, i) => (
              <li key={i}>{err}</li>
            ))}
            {errors.length > 5 && <li>...and {errors.length - 5} more</li>}
          </ul>
        </div>
      )}

      <div className="max-h-64 overflow-y-auto border border-surface-container rounded-xl">
        <table className="w-full text-sm">
          <thead className="bg-surface-container-low sticky top-0">
            <tr>
              <th className="px-3 py-2 text-left font-semibold text-outline">Name</th>
              <th className="px-3 py-2 text-left font-semibold text-outline">Phone</th>
              <th className="px-3 py-2 text-left font-semibold text-outline">Email</th>
            </tr>
          </thead>
          <tbody>
            {preview?.slice(0, 50).map((row, idx) => (
              <tr key={idx} className="border-t border-surface-container hover:bg-surface-container-low/50">
                <td className="px-3 py-2 font-medium text-on-surface truncate max-w-[200px]">{row.name}</td>
                <td className="px-3 py-2 text-outline truncate max-w-[150px]">{row.phone || "—"}</td>
                <td className="px-3 py-2 text-outline truncate max-w-[200px]">{row.email || "—"}</td>
              </tr>
            ))}
            {preview && preview.length > 50 && (
              <tr>
                <td colSpan={3} className="px-3 py-2 text-center text-outline text-sm">
                  ... and {preview.length - 50} more contacts
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          className="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface font-semibold hover:bg-surface-container transition-colors"
          onClick={removeFile}
          disabled={importing}
        >
          Cancel
        </button>
        <button
          className="px-4 py-2 rounded-xl bg-primary text-on-primary font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm"
          onClick={handleImport}
          disabled={importing || !preview || preview.length === 0}
        >
          {importing ? (
            <>
              <span className="material-symbols-outlined text-[18px] animate-spin mr-2">sync</span>
              Importing...
            </>
          ) : (
            `Import ${parsedCount} Contact${parsedCount !== 1 ? "s" : ""}`
          )}
        </button>
      </div>
    </div>
  );
}