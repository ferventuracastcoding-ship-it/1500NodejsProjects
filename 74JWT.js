jwt.verify(token, JWT_SECRET, {
  issuer: "million-dollar-manager",
  audience: "financial dashboard",
  algorithims: ["HS256"]
}, (err) {
  return res.status(401).json({
    error: "Invalid opr expired token."
  });
}
res.user = decode;
next();
});
