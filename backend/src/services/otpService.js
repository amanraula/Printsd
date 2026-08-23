async function sendOtp(phoneNumber) {
  console.log(`Prototype OTP for ${phoneNumber}: 1234`);
  return { sent: true };
}

function verifyOtp(_phoneNumber, otp) {
  return otp === "1234";
}

module.exports = { sendOtp, verifyOtp };
