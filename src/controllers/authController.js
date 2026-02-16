import handleResponse from "../middleware/handleResponse.js";
import { registerUser, loginUser } from "../models/authModel.js";
export const registerUserController = async (req, res, next) => {
  try {
    const result = await registerUser(
      req.body.user_name,
      req.body.user_email,
      req.body.user_pass,
      req.body.user_role,
      req.body.is_doctor,
      req.body.first_name,
      req.body.last_name,
      req.body.dob,
      req.body.phone,
      req.body.address,
      req.body.city,
      req.body.state,
      req.body.zip,
    );
    handleResponse(res, 201, result, "User created successfully");
  } catch (err) {
    next(err);
  }
};

export const loginUserController = async (req, res, next) => {
  try {
    const result = await loginUser(req.body.user_email, req.body.user_pass);

    if (result?.error) {
      return handleResponse(res, 401, null, result.error);
    }
    // Fallback if result is not ok and no error
    return handleResponse(res, 400, null, "Invalid login response");
  } catch (err) {
    next(err);
  }
};
