import React, { useState, useEffect } from "react";
import axios from "axios";
import Snackbar from "@mui/material/Snackbar";
import "./customTheme.css"; // Import custom styles for color and navbar

const apiBase = "http://localhost:5004/api/Employees";

const EmployeeManager = () => {
  const [skills, setSkills] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [form, setForm] = useState({
    employeeID: "",
    name: "",
    email: "",
    isOtAllowed: false,
    department: "",
    skillIDs: [],
    photo: null,
  });

  const [previewUrl, setPreviewUrl] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const [snack, setSnack] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showSnackbar = (message, severity = "success") => {
    setSnack({ open: true, message, severity });
  };

  const departmentOptions = [
    { id: "HR", name: "Admin" },
    { id: "IT", name: "HrManager" },
    { id: "FIN", name: "Requierting Agency" },
    { id: "MKT", name: "CEO" },
  ];

  const generateNewEmployeeID = () => {
    if (employees.length === 0) return "E001";
    const maxIdNumber = employees
      .map((e) => parseInt(e.employeeID.substring(1)))
      .reduce((max, curr) => (curr > max ? curr : max), 0);
    return "E" + (maxIdNumber + 1).toString().padStart(3, "0");
  };

  useEffect(() => {
    fetchSkills();
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (!isEditMode) {
      const newId = generateNewEmployeeID();
      setForm((prev) => ({ ...prev, employeeID: newId, photo: null }));
      setPreviewUrl(null);
    }
  }, [employees, isEditMode]);

  const fetchSkills = async () => {
    try {
      const res = await axios.get(`${apiBase}/skills`);
      setSkills(res.data);
    } catch (error) {
      console.error("Failed to fetch skills:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddSkill = (skillId) => {
    if (skillId && !form.skillIDs.includes(skillId)) {
      setForm((prev) => ({
        ...prev,
        skillIDs: [...prev.skillIDs, skillId],
      }));
    }
  };

  const handleRemoveSkill = (skillId) => {
    setForm((prev) => ({
      ...prev,
      skillIDs: prev.skillIDs.filter((id) => id !== skillId),
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    setForm((prev) => ({ ...prev, photo: file }));

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await axios.get(apiBase);
      const sorted = res.data.sort((a, b) => {
        const aNum = parseInt(a.employeeID.replace(/\D/g, ""));
        const bNum = parseInt(b.employeeID.replace(/\D/g, ""));
        return bNum - aNum;
      });
      setEmployees(sorted);
    } catch (error) {
      console.error("Failed to fetch employees:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      formData.append("EmployeeID", form.employeeID);
      formData.append("Name", form.name);
      formData.append("Email", form.email);
      formData.append("IsOtAllowed", form.isOtAllowed);
      formData.append("Department", form.department);
      if (form.photo) formData.append("Photo", form.photo);
      form.skillIDs.forEach((id) => formData.append("SkillIDs", id));

      if (isEditMode) {
        await axios.put(`${apiBase}/${form.employeeID}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        showSnackbar("Employee updated successfully!", "info");
      } else {
        await axios.post(`${apiBase}/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        showSnackbar("Employee added successfully!");
      }

      setForm({
        employeeID: "",
        name: "",
        email: "",
        isOtAllowed: false,
        department: "",
        skillIDs: [],
        photo: null,
      });
      setPreviewUrl(null);
      setIsEditMode(false);
      fetchEmployees();
    } catch (error) {
      console.error("Submit failed:", error);
      showSnackbar("Failed to save employee.", "error");
    }
  };

  const handleEdit = (emp) => {
    setForm({
      employeeID: emp.employeeID,
      name: emp.name,
      email: emp.email,
      IsActive: emp.isOtAllowed,
      department: emp.department,
      skillIDs: skills
        .filter((s) => emp.skills.includes(s.skillName))
        .map((s) => s.skillID),
      photo: null,
    });

    setPreviewUrl(
      emp.photoPath ? `http://localhost:5004/${emp.photoPath}` : null
    );
    setIsEditMode(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure?")) {
      try {
        await axios.delete(`${apiBase}/${id}`);
        fetchEmployees();
        showSnackbar("Employee deleted!", "error");
      } catch (error) {
        console.error("Delete failed:", error);
        showSnackbar("Failed to delete employee.", "error");
      }
    }
  };

  // Navbar links
  const navbarLinks = [
    { label: "Home", href: "src/Cards.jsx" },
    { label: "Employer", href: "Component/" },
    { label: "Notification", href: "#" },
    { label: "Signup", href: "#" },
    { label: "Login", href: "#" },
  ];

  return (
    <>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg custom-navbar mb-4">
        <div className="container-fluid">
          <a className="navbar-brand d-flex align-items-center" href="#">
            <img
              src="src/assets/Cool Blues and Grays TechJobs Portal Logo.png"
              width="20"
              height="20"
              className="me-2 logo-img"
            />
            <span className="fw-bold fs-4 custom-navbar-brand">
              Employer Notification System
            </span>
          </a>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              {navbarLinks.map((link) => (
                <li key={link.label} className="nav-item">
                  <a className="nav-link custom-nav-link" href={link.href}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>

      <div className="container-fluid my-5">
        <h2 className="mb-4 text-center custom-title">
          {isEditMode ? "Edit" : "Add"} EmployersNotification
        </h2>
        <form
          onSubmit={handleSubmit}
          className="mb-5 p-4 border rounded shadow bg-white custom-form"
          encType="multipart/form-data"
        >
          <div className="row">
            {/* Left column */}
            <div className="col-md-6">
              <div className="mb-3">
                <label className="form-label fw-semibold">Company Name</label>
                <input
                  type="text"
                  className="form-control custom-input"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter full name"
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">CompanyEmail</label>
                <input
                  type="email"
                  className="form-control custom-input"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter email address"
                />
              </div>
              <div className="mb-3 form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  name="isOtAllowed"
                  checked={form.isOtAllowed}
                  onChange={handleChange}
                  id="isOtAllowed"
                />
                <label
                  htmlFor="isOtAllowed"
                  className="form-check-label fw-semibold"
                >
                  IsActive
                </label>
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">User</label>
                <select
                  className="form-select custom-select"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select User --</option>
                  {departmentOptions.map((dep) => (
                    <option key={dep.id} value={dep.name}>
                      {dep.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Company Logo</label>
                <input
                  type="file"
                  className="form-control custom-input"
                  accept="image/*"
                  onChange={handlePhotoChange}
                />
                {previewUrl && (
                  <div className="mt-2">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      height="100"
                      className="rounded border"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Right column */}
            <div className="col-md-6">
              <div className="mb-3">
                <label className="form-label fw-semibold">Notification</label>
                <select
                  className="form-select custom-select"
                  onChange={(e) => handleAddSkill(e.target.value)}
                  value=""
                >
                  <option value="">-- Select Notification --</option>
                  {skills
                    .filter((skill) => !form.skillIDs.includes(skill.skillID))
                    .map((skill) => (
                      <option key={skill.skillID} value={skill.skillID}>
                        {skill.skillName}
                      </option>
                    ))}
                </select>
                <div className="mt-3">
                  {form.skillIDs.map((skillId) => {
                    const skill = skills.find((s) => s.skillID === skillId);
                    return (
                      <span
                        key={skillId}
                        className="badge custom-badge me-2 mb-2 d-inline-flex align-items-center"
                      >
                        {skill?.skillName}
                        <button
                          type="button"
                          className="btn-close btn-close-white btn-sm ms-2"
                          aria-label="Remove"
                          onClick={() => handleRemoveSkill(skillId)}
                          style={{ cursor: "pointer" }}
                        />
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="d-flex justify-content-Center">
              <button
                className="btn btn-primary"
                type="submit"
                style={{ minWidth: "140px" }}
                disabled={
                  !form.name ||
                  !form.email ||
                  !form.department ||
                  (isEditMode && !form.skillIDs.length)
                    ? true
                    : false
                }
                onClick={handleSubmit}
              >
                {isEditMode ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </form>
        <h2 className="mb-3 text-center custom-title">
          EmployerNotification List
        </h2>
        <div className="row">
          {employees.length === 0 && (
            <div className="col-12 text-center text-muted py-4">
              No employees found.
            </div>
          )}
          {employees.map((emp) => (
            <div key={emp.employeeID} className="col-md-4 col-lg-3 mb-4">
              <div className="card shadow rounded custom-card h-100">
                <div className="card-body text-center">
                  <div className="mb-3">
                    {emp.photoPath ? (
                      <img
                        src={`http://localhost:5004/${emp.photoPath}`}
                        alt="Employee"
                        height="80"
                        style={{ objectFit: "cover", borderRadius: "50%" }}
                        className="border"
                      />
                    ) : (
                      <span className="text-muted">No Photo</span>
                    )}
                  </div>
                  <h5 className="card-title fw-bold">{emp.name}</h5>

                  <p className="card-text mb-1">
                    <strong>Email:</strong> {emp.email}
                  </p>
                  <p className="card-text mb-1">
                    <strong>IsActive:</strong> {emp.isOtAllowed ? "Yes" : "No"}
                  </p>
                  <p className="card-text mb-1">
                    <strong>User:</strong> {emp.department}
                  </p>
                  <div className="mb-2">
                    <strong>Notification: </strong>
                    {emp.skills.length === 0 ? (
                      <span className="text-muted">None</span>
                    ) : (
                      emp.skills.map((skill, idx) => (
                        <span key={skill} className="badge custom-badge me-1">
                          {skill}
                        </span>
                      ))
                    )}
                  </div>
                  <div>
                    <button
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => handleEdit(emp)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(emp.employeeID)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack((prev) => ({ ...prev, open: false }))}
        message={snack.message}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </>
  );
};

export default EmployeeManager;
