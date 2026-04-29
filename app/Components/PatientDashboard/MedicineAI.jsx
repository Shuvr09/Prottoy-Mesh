"use client";
import React, { useState } from "react";
import {
  ArrowLeft,
  Bot,
  Send,
  Loader,
  AlertCircle,
  CheckCircle,
  Search,
  Plus,
  Trash2,
  RotateCcw,
  Zap,
} from "lucide-react";

const MedicineAI = () => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchHistory, setSearchHistory] = useState([]);


  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/openai/medicine`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ query: query.trim() }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to get medicine information");
      }

      const data = await response.json();

      // Parse the AI response

      // Handle the API response structure
      let parsedResult = null;

      // Check if the response has the expected structure
      if (data && typeof data === "object") {
        // If data has a 'result' property, use it
        if (data.result) {
          if (typeof data.result === "object") {
            parsedResult = data.result;
          } else if (typeof data.result === "string") {
            try {
              parsedResult = JSON.parse(data.result);
            } catch (parseError) {
              console.error("JSON parse error:", parseError);
              throw new Error("Invalid JSON in response");
            }
          }
        } else {
          // If no 'result' property, use the data directly
          parsedResult = data;
        }
      } else {
        throw new Error("Invalid response structure");
      }

      if (!parsedResult) {
        throw new Error("No valid data received from API");
      }

      setResult(parsedResult);

      // Add to search history
      setSearchHistory((prev) => [
        { query: query.trim(), timestamp: new Date(), result: parsedResult },
        ...prev.slice(0, 4), // Keep only last 5 searches
      ]);
    } catch (err) {
      console.error("Search error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };



  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSearch();
    }
  };



  const formatMedicineInfo = (medicineData, queryKey) => {
    const medicine = medicineData[queryKey];

    if (!medicine) return null;

    if (medicine.error) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <h3 className="font-semibold text-red-800">Medicine Not Found</h3>
          </div>
          <p className="text-red-700">{medicine.error}</p>
        </div>
      );
    }

    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                {medicine.name}
              </h3>
              {medicineData.predict === true && (
                <p className="text-sm text-orange-600">
                  * Predicted match based on your search
                </p>
              )}
            </div>
          </div>

        </div>

        <div className="space-y-4">
          {medicine.description && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Description</h4>
              <p className="text-gray-700">{medicine.description}</p>
            </div>
          )}

          {medicine.usage && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Usage</h4>
              <p className="text-gray-700">{medicine.usage}</p>
            </div>
          )}

          {medicine.dosage && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Dosage</h4>
              <p className="text-gray-700 bg-blue-50 p-3 rounded-lg">
                {medicine.dosage}
              </p>
            </div>
          )}

          {medicine.sideEffects && medicine.sideEffects.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Side Effects</h4>
              <div className="bg-yellow-50 p-3 rounded-lg">
                <ul className="list-disc list-inside space-y-1">
                  {medicine.sideEffects.map((effect, index) => (
                    <li key={index} className="text-yellow-800">
                      {effect}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {medicine.alternatives && medicine.alternatives.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Alternatives</h4>
              <div className="flex flex-wrap gap-2">
                {medicine.alternatives.map((alt, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm cursor-pointer hover:bg-green-200 transition-colors"
                    onClick={() => setQuery(alt)}
                  >
                    {alt}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 p-3 bg-red-50 rounded-lg">
          <p className="text-red-700 text-sm">
            <strong>Disclaimer:</strong> This information is for educational
            purposes only. Always consult with a healthcare professional before
            taking any medication.
          </p>
        </div>
      </div>
    );
  };

  const quickSearches = [
    "Paracetamol",
    "Ibuprofen",
    "Aspirin",
    "Amoxicillin",
    "Omeprazole",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => (window.location.href = "/patient-dash")}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Medicine Help AI
                  </h1>
                  <p className="text-gray-600">
                    Get AI-powered medicine information & comparisons
                  </p>
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Compare Panel */}
      
        {/* Search Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Bot className="w-6 h-6 text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Ask about any medicine
            </h2>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter medicine name (brand name, generic name, or even with typos)..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
              />
            </div>

            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Try searching for common medicines or use brand/generic names
              </p>
              <button
                onClick={handleSearch}
                disabled={loading || !query.trim()}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Search
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Search Suggestions */}
          <div className="mt-6">
            <p className="text-sm font-medium text-gray-700 mb-3">
              Quick searches:
            </p>
            <div className="flex flex-wrap gap-2">
              {quickSearches.map((medicine) => (
                <button
                  key={medicine}
                  onClick={() => setQuery(medicine)}
                  className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors duration-200"
                >
                  {medicine}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-6">
            <div className="flex items-center justify-center">
              <div className="flex items-center gap-3">
                <Loader className="w-6 h-6 animate-spin text-purple-600" />
                <p className="text-gray-600">
                  Searching for medicine information...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* What did you mean section - shown when predict is true */}
        {result && result.predict && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              <h3 className="font-semibold text-orange-800">
                What did you mean?
              </h3>
            </div>
            <p className="text-orange-700 mb-4">
              We found a similar medicine based on your search. Did you mean one
              of these?
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.keys(result)
                .filter((key) => key !== "predict")
                .map((medicineKey) => (
                  <button
                    key={medicineKey}
                    onClick={() => setQuery(medicineKey)}
                    className="px-4 py-2 bg-orange-100 text-orange-800 rounded-lg hover:bg-orange-200 transition-colors duration-200 flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {result[medicineKey]?.name || medicineKey}
                  </button>
                ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h3 className="font-semibold text-red-800">Error</h3>
            </div>
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Results Section */}
        {result && (
          <div className="space-y-6">
            {Object.keys(result)
              .filter((key) => key !== "predict")
              .map((medicineKey) => (
                <div key={medicineKey}>
                  {formatMedicineInfo(result, medicineKey)}
                </div>
              ))}
          </div>
        )}

        {/* Search History */}
        {searchHistory.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Search className="w-5 h-5" />
              Recent Searches
            </h3>
            <div className="space-y-3">
              {searchHistory.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.query}</p>
                    <p className="text-sm text-gray-500">
                      {item.timestamp.toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQuery(item.query)}
                      className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition-colors duration-200"
                    >
                      Search Again
                    </button>

                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="font-semibold text-blue-900 mb-2">How it works</h3>
          <ul className="text-blue-800 text-sm space-y-1">
            <li>• Search by brand name, generic name, or company name</li>
            <li>• AI can handle typos and misspellings</li>
            <li>• Get information about usage, dosage, and side effects</li>
            <li>• Find alternative medicines</li>

            <li>• Always consult with healthcare professionals</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MedicineAI;
