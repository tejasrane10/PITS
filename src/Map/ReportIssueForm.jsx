import { useState, useEffect } from "react";
import IssueMap from "./IssueMap";
import { Camera, UserRoundCheck, MapPin } from "lucide-react";
import { createIssue } from "../services/api";

export default function ReportIssueForm({ user }) {
    const [form, setForm] = useState(() => ({
        title: "",
        category: "",
        description: "",
        urgency: "medium",
        images: [],
        location: null,
        contactName: user?.name || "",
        contactPhone: user?.phone || "",
        email: user?.email || "",
        area: user?.address || "",
        agreeTerms: false,
    }));

    // keep form in sync if user prop changes
    useEffect(() => {
        if (user) {
            setForm((prev) => ({
                ...prev,
                contactName: user.name || prev.contactName,
                contactPhone: user.phone || prev.contactPhone,
                email: user.email || prev.email,
                area: user.address || prev.area,
            }));
        }
    }, [user]);

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [lastTicketId, setLastTicketId] = useState(null);
    const [imagePreview, setImagePreview] = useState([]);

    const categories = [
        { name: "Road & Infrastructure", icon: "🛣️" },
        { name: "Garbage & Waste", icon: "🗑️" },
        { name: "Water & Sewage", icon: "💧" },
        { name: "Electricity", icon: "⚡" },
        { name: "Street Light", icon: "💡" },
        { name: "Public Safety", icon: "🚨" },
        { name: "Environment", icon: "🌱" },
        { name: "Other", icon: "📋" },
    ];

    const urgencyLevels = [
        { value: "low", label: "Low", color: "bg-blue-100 border-blue-400", textColor: "text-blue-700" },
        { value: "medium", label: "Medium", color: "bg-yellow-100 border-yellow-400", textColor: "text-yellow-700" },
        { value: "high", label: "High", color: "bg-red-100 border-red-400", textColor: "text-red-700" },
    ];

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({
            ...form,
            [name]: type === "checkbox" ? checked : value,
        });
        if (errors[name]) {
            setErrors({ ...errors, [name]: "" });
        }
    };

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length + form.images.length > 3) {
            setErrors({ ...errors, images: "Maximum 3 images allowed" });
            return;
        }

        const readFileAsDataURL = (file) =>
            new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve({ name: file.name, data: reader.result });
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });

        Promise.all(files.map((f) => readFileAsDataURL(f))).then((dataUrls) => {
            const newImages = [...form.images, ...dataUrls];
            setForm((prev) => ({ ...prev, images: newImages }));
            const previews = newImages.map((img) => img.data);
            setImagePreview(previews);
            setErrors({ ...errors, images: "" });
        }).catch(() => setErrors({ ...errors, images: "Failed to read images" }));
    };

    const removeImage = (index) => {
        const updatedImages = form.images.filter((_, i) => i !== index);
        const updatedPreviews = imagePreview.filter((_, i) => i !== index);
        setForm((prev) => ({ ...prev, images: updatedImages }));
        setImagePreview(updatedPreviews);
    };

    const validateForm = () => {
        const newErrors = {};
        if (!form.title.trim()) newErrors.title = "Issue title is required";
        if (!form.category) newErrors.category = "Please select a category";
        if (!form.description.trim()) newErrors.description = "Description is required";
        if (form.description.length < 10) newErrors.description = "Description must be at least 10 characters";
        if (!form.contactName.trim()) newErrors.contactName = "Your name is required";
        if (!form.contactPhone.trim()) newErrors.contactPhone = "Phone number is required";
        if (!/^\d{10}$/.test(form.contactPhone.replace(/\D/g, ""))) newErrors.contactPhone = "Invalid phone number";
        if (!form.area.trim()) newErrors.area = "Area/Location name is required";
        if (form.images.length === 0) newErrors.images = "At least one image is required";
        if (!form.location) newErrors.location = "Please capture location";
        if (!form.agreeTerms) newErrors.agreeTerms = "You must agree to the terms";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const getLocation = () => {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setForm({
                    ...form,
                    location: {
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude,
                    },
                });
                setErrors({ ...errors, location: "" });
            },
            () => setErrors({ ...errors, location: "Unable to fetch location. Please try again." })
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        try {
            // Build issue object for API (matching backend model)
            const issue = {
                title: form.title,
                description: form.description,
                location: form.area,  // Backend expects 'location', not lat/lng
                // Note: category, urgency, contact_name, etc. are stored frontend-side
                // Backend model only has: title, description, location, image, status, created_by
            };

            // Submit to backend API
            const response = await createIssue(issue);
            

            setLoading(false);
            setSubmitSuccess(true);
            setLastTicketId(response.id || `ISS-${Date.now()}`);
            setTimeout(() => {
                setSubmitSuccess(false);
                setForm({
                    title: "",
                    category: "",
                    description: "",
                    urgency: "medium",
                    images: [],
                    location: null,
                    contactName: user?.name || "",
                    contactPhone: user?.phone || "",
                    email: user?.email || "",
                    area: user?.address || "",
                    agreeTerms: false,
                });
                setImagePreview([]);
            }, 3000);
        } catch (err) {
            setLoading(false);
            console.error("Submission error:", err);
            setErrors({ submit: err.message || 'Failed to submit. Please check your connection and try again.' });
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            {/* Success Modal */}
            {submitSuccess && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black opacity-40" />
                    <div className="relative bg-white rounded-xl shadow-lg p-8 w-11/12 max-w-sm transform transition-transform duration-300 text-center">
                        <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-4xl mx-auto mb-4">✓</div>
                        <h3 className="text-xl font-semibold mb-2">Issue Submitted Successfully!</h3>
                        <p className="text-gray-600 mb-4">Your issue has been registered. Ticket ID: <span className="font-semibold">{lastTicketId}</span></p>
                        <p className="text-sm text-gray-500">You'll receive updates via email and phone.</p>
                    </div>
                </div>
            )}

            {errors.submit && (
                <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                    {errors.submit}
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg overflow-hidden">
                {/* Header */}
                {/* <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 md:p-8">
                    <h2 className="text-2xl md:text-3xl font-bold mb-2">Report a Public Issue</h2>
                    <p className="text-blue-100">Help us make our city better by reporting problems you encounter</p>
                </div> */}

                {/* Form Content */}
                <div className="p-6 md:p-8 space-y-6 bg-gray">
                    {/* Issue Details Section */}
                    <div>
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-1">
                            <span className="text-2xl">📝</span> Issue Details
                        </h3>
                        <div className="space-y-4">
                            {/* Title */}
                            <div>
                                <label className="block font-medium text-gray-700 mb-2">Issue Title *</label>
                                <input
                                    type="text"
                                    name="title"
                                    placeholder="e.g. Pothole near Central School"
                                    value={form.title}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${errors.title ? "border-red-500" : "border-gray-300"}`}
                                />
                                {errors.title && <p className="text-red-600 text-sm mt-1">{errors.title}</p>}
                            </div>

                            {/* Category */}
                            <div>
                                <label className="block font-medium text-gray-700 mb-3">Category *</label>
                                <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                                    {categories.map((cat) => (
                                        <label
                                            key={cat.name}
                                            className={`p-3 border-2 rounded-lg cursor-pointer transition text-center ${form.category === cat.name
                                                ? "border-blue-500 bg-blue-50"
                                                : "border-gray-300 hover:border-blue-300"
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name="category"
                                                value={cat.name}
                                                checked={form.category === cat.name}
                                                onChange={handleChange}
                                                className="hidden"
                                            />
                                            <div className="text-2xl mb-1">{cat.icon}</div>
                                            <div className="text-xs font-medium">{cat.name}</div>
                                        </label>
                                    ))}
                                </div>
                                {errors.category && <p className="text-red-600 text-sm mt-2">{errors.category}</p>}
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block font-medium text-gray-700 mb-2">Description *</label>
                                <textarea
                                    name="description"
                                    placeholder="Provide detailed information about the issue..."
                                    rows="5"
                                    value={form.description}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${errors.description ? "border-red-500" : "border-gray-300"}`}
                                />
                                <div className="flex justify-between items-center mt-2">
                                    <p className="text-xs text-gray-500">Min 10 characters</p>
                                    <p className={`text-sm ${form.description.length < 10 ? "text-red-600" : "text-green-600"}`}>{form.description.length}/500</p>
                                </div>
                                {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description}</p>}
                            </div>

                            {/* Urgency Level */}
                            <div>
                                <label className="block font-medium text-gray-700 mb-3">Urgency Level *</label>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    {urgencyLevels.map((level) => (
                                        <label
                                            key={level.value}
                                            className={`flex-1 p-3 border-2 rounded-lg cursor-pointer text-center transition ${form.urgency === level.value
                                                ? `${level.color} border-2`
                                                : "border-gray-300 hover:border-gray-400"
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name="urgency"
                                                value={level.value}
                                                checked={form.urgency === level.value}
                                                onChange={handleChange}
                                                className="hidden"
                                            />
                                            <div className={`font-semibold ${level.textColor}`}>{level.label}</div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Location Section */}
                    <div className="border-t pt-6">
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <span className="text-2xl">📍</span> Location
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block font-medium text-gray-700 mb-2">Area/Locality Name *</label>
                                <input
                                    type="text"
                                    name="area"
                                    placeholder="e.g. Main Street, Downtown"
                                    value={form.area}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.area ? "border-red-500" : "border-gray-300"}`}
                                />
                                {errors.area && <p className="text-red-600 text-sm mt-1">{errors.area}</p>}
                            </div>

                            <button
                                type="button"
                                onClick={getLocation}
                                className="flex justify-center gap-2 w-full bg-blue-100 text-blue-700 py-3 rounded-lg hover:bg-blue-200 transition font-medium"
                            >
                                <MapPin /> Capture Current Location
                            </button>

                            {form.location && (
                                <div>
                                    <p className="text-sm text-green-600 font-medium mb-3">✓ Location captured</p>
                                    <IssueMap location={form.location} />
                                </div>
                            )}
                            {errors.location && <p className="text-red-600 text-sm">{errors.location}</p>}
                        </div>
                    </div>

                    {/* Photo Upload Section */}
                    <div className="border-t pt-6">
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <span className="text-2xl">📸</span> Photo Evidence
                        </h3>
                        <div className="space-y-4">
                            <label className="block border-2 border-dashed border-blue-300 rounded-lg p-6 text-center cursor-pointer hover:bg-blue-50 transition">
                                <input
                                    type="file"
                                    name="images"
                                    accept="image/*"
                                    multiple
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                                <div className="flex justify-center text-4xl mb-2"><Camera /></div>
                                <p className="text-gray-700 font-medium">Click to upload or drag and drop</p>
                                <p className="text-sm text-gray-500">PNG, JPG, GIF up to 5MB (Max 3 images)</p>
                            </label>
                            {errors.images && <p className="text-red-600 text-sm">{errors.images}</p>}

                            {/* Image Previews */}
                            {imagePreview.length > 0 && (
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {imagePreview.map((preview, index) => (
                                        <div key={index} className="relative">
                                            <img src={preview} alt={`Preview ${index}`} className="w-full h-32 object-cover rounded-lg" />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Contact Information Section */}
                    <div className="border-t pt-6">
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <span className="text-2xl"><UserRoundCheck /></span> Contact Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block font-medium text-gray-700 mb-2">Full Name *</label>
                                <input
                                    type="text"
                                    disabled
                                    name="contactName"
                                    placeholder="Your name"
                                    value={form.contactName}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.contactName ? "border-red-500" : "border-gray-300"}`}
                                />
                                {errors.contactName && <p className="text-red-600 text-sm mt-1">{errors.contactName}</p>}
                            </div>

                            <div>
                                <label className="block font-medium text-gray-700 mb-2">Phone Number *</label>
                                <input
                                    disabled
                                    type="tel"
                                    name="contactPhone"
                                    placeholder="10-digit phone number"
                                    value={form.contactPhone}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.contactPhone ? "border-red-500" : "border-gray-300"}`}
                                />
                                {errors.contactPhone && <p className="text-red-600 text-sm mt-1">{errors.contactPhone}</p>}
                            </div>

                            <div className="md:col-span-2">
                                <label className="block font-medium text-gray-700 mb-2">Email Address </label>
                                <input
                                    disabled
                                    type="email"
                                    name="email"
                                    placeholder="your.email@example.com"
                                    value={form.email}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.email ? "border-red-500" : "border-gray-300"}`}
                                />
                                {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Terms & Conditions */}
                    <div className="border-t pt-6">
                        <label className="flex items-start gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                name="agreeTerms"
                                checked={form.agreeTerms}
                                onChange={handleChange}
                                className="mt-1 w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">
                                I agree that the information provided is true and accurate. I understand that providing false information may result in penalties.{" "}
                                <a href="#" className="text-blue-600 hover:underline">
                                    Read full terms
                                </a>
                            </span>
                        </label>
                        {errors.agreeTerms && <p className="text-red-600 text-sm mt-2">{errors.agreeTerms}</p>}
                    </div>

                    {/* Submit Button */}
                    <div className="border-t pt-6">
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-4 rounded-lg font-semibold text-white text-lg transition ${loading
                                ? "bg-gray-400 cursor-not-allowed"
                                : "bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                                }`}
                        >
                            {loading ? "Submitting..." : "Submit Issue Report"}
                        </button>
                        <p className="text-center text-xs text-gray-500 mt-3">
                            By submitting, you'll receive a ticket ID for tracking your issue.
                        </p>
                    </div>
                </div>
            </form>
        </div>
    );
}
