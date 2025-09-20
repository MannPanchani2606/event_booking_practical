import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const authenticate = async (req, res, next) => {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader) {
    return res.status(401).json({ message: 'No token provided' });
  }

  // Expect header format: "Bearer <token>"
  const [bearer, token] = authorizationHeader.split(' ');
  if (bearer !== 'Bearer') {
    return res.status(401).json({ message: 'Invalid token type' });
  }

  try {
    // Verify token with secret key
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    // Find user from database and exclude password field
    const user = await User.findById(payload.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid token: user not found' });
    }

    req.user = user;

    // Pass control to the next handler
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ message: 'Unauthorized', error: err.message });
  }
};

export default authenticate;
