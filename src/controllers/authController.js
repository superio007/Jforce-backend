import {
  successResponse,
  errorResponse,
} from "../middleware/handleResponse.js";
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
    return successResponse(res, result, 201);
  } catch (err) {
    next(err);
  }
};

export const loginUserController = async (req, res, next) => {
  try {
    const result = await loginUser(req.body.user_email, req.body.user_pass);

    if (result?.error) {
      return errorResponse(res, "AUTHENTICATION_ERROR", result.error, 401);
    }

    return successResponse(res, result, 200);
  } catch (err) {
    next(err);
  }
};
