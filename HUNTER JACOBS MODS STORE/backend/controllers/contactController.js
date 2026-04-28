function getContactInfo(req, res) {
  res.json({
    email: process.env.CONTACT_EMAIL || "midnighthauntings4@gmail.com",
    discord: process.env.CONTACT_DISCORD || "kingjr420."
  });
}

export { getContactInfo };
