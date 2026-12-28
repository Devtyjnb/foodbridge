import User from '../models/User.js';
import NgoProfile from '../models/NgoProfile.js';
import Donation from '../models/Donation.js';
import Report from '../models/Report.js';
import { notify } from '../services/notificationService.js';
import { takeDown, releaseClaims } from '../services/moderationService.js';

const completed = { $match: { status: 'completed' } };
const countBy = (field) => Donation.aggregate([{ $group: { _id: field, count: { $sum: 1 } } }]);

export async function getStats(req, res) {
  const [donors, verified, pending, openReports, byStatus, byCategory, monthly, weight] = await Promise.all([
    User.countDocuments({ role: 'donor' }),
    NgoProfile.countDocuments({ verificationStatus: 'verified' }),
    NgoProfile.countDocuments({ verificationStatus: 'pending' }),
    Report.countDocuments({ status: 'open' }),
    countBy('$status'),
    countBy('$category'),
    Donation.aggregate([
      completed,
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$updatedAt', timezone: 'Asia/Kolkata' } }, count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
      { $limit: 6 },
    ]),
    Donation.aggregate([completed, { $group: { _id: null, kg: { $sum: '$estimatedKg' } } }]),
  ]);

  res.json({
    totals: { donors, verified, pending, openReports, kg: Math.round(weight[0]?.kg ?? 0) },
    byStatus,
    byCategory,
    monthly: monthly.reverse(),
  });
}

export async function listNgos(req, res) {
  const allowed = ['pending', 'verified', 'rejected'];
  const status = allowed.includes(req.query.status) ? req.query.status : 'pending';
  const ngos = await NgoProfile.find({ verificationStatus: status })
    .populate('user', 'name email phone')
    .sort({ createdAt: 1 });
  res.json({ ngos });
}

export async function reviewNgo(req, res) {
  const ngo = await NgoProfile.findOneAndUpdate(
    { _id: req.params.id, verificationStatus: 'pending' },
    {
      verificationStatus: req.body.status,
      rejectionReason: req.body.reason ?? '',
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
    },
    { returnDocument: 'after' }
  );
  if (!ngo) return res.status(409).json({ message: 'This application was already reviewed' });

  const message =
    req.body.status === 'verified'
      ? 'Your NGO is verified. You can now claim food.'
      : `Your NGO application was rejected: ${req.body.reason}`;
  await notify(ngo.user, message);
  res.json({ ngo });
}

export async function listUsers(req, res) {
  const role = req.query.role === 'ngo' ? 'ngo' : 'donor';
  const users = await User.find({ role }).select('name email phone role accountStatus').sort({ createdAt: -1 }).limit(100);
  res.json({ users });
}

export async function setAccountStatus(req, res) {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, role: { $in: ['donor', 'ngo'] } },
    { accountStatus: req.body.accountStatus },
    { returnDocument: 'after' }
  );
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (user.accountStatus === 'suspended') {
    if (user.role === 'ngo') await releaseClaims(user._id);
    else {
      const ids = await Donation.find({ donor: user._id, status: { $in: ['available', 'claimed'] } }).distinct('_id');
      for (const id of ids) await takeDown(id, 'Donor account suspended');
    }
  }
  res.json({ message: 'Updated' });
}

export async function listDonations(req, res) {
  const { status } = req.query;
  const filter = typeof status === 'string' && status ? { status } : {};
  const donations = await Donation.find(filter)
    .select('foodName description status images donor createdAt')
    .populate('donor', 'name email')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ donations });
}

export async function removeDonation(req, res) {
  const removed = await takeDown(req.params.id, req.body.reason);
  if (!removed) return res.status(409).json({ message: 'Only available or claimed listings can be removed' });
  res.json({ message: 'Removed' });
}

export async function listReports(req, res) {
  const status = req.query.status === 'resolved' ? 'resolved' : 'open';
  const reports = await Report.find({ status })
    .populate('reporter', 'name email role')
    .populate('reportedUser', 'name email role accountStatus')
    .populate('donation', 'foodName status')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ reports });
}

export async function resolveReport(req, res) {
  const report = await Report.findOneAndUpdate(
    { _id: req.params.id, status: 'open' },
    { status: 'resolved', resolution: req.body.resolution }
  );
  if (!report) return res.status(409).json({ message: 'Report already resolved' });
  res.json({ message: 'Resolved' });
}