import React from "react";

// Props: employees (array), handleEdit (function), handleDelete (function)
const Cards = ({ employees, handleEdit, handleDelete }) => (
  <>
    <h2 className="mb-3 text-center custom-title">Employee List</h2>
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
              <ul className="list-group list-group-flush mb-3">
                <li className="list-group-item">
                  <strong>Email:</strong> {emp.email}
                </li>
                <li className="list-group-item">
                  <strong>IsActive:</strong> {emp.isOtAllowed ? "Yes" : "No"}
                </li>
                <li className="list-group-item">
                  <strong>Department:</strong> {emp.department}
                </li>
                <li className="list-group-item">
                  <strong>Skills: </strong>
                  {emp.skills.length === 0 ? (
                    <span className="text-muted">None</span>
                  ) : (
                    emp.skills.map((skill) => (
                      <span key={skill} className="badge custom-badge me-1">
                        {skill}
                      </span>
                    ))
                  )}
                </li>
              </ul>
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
  </>
);

export default Cards;
