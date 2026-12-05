const express = require('express');
const router = express.Router();
const Student = require('../models/student');
const Staff = require('../models/staff');
const Attendance = require('../models/attendance');
const Fee = require('../models/fee');
const Announcement = require('../models/announcement');
const Class = require('../models/class');
const Tenant = require('../models/tenant');
const PLAN_LIMITS = require('../config/plans');
const auth = require('../middlewares/auth');
const checkPermission = require('../middlewares/rbac');

// Shape a tenant document into the settings payload used by the admin portal
const serializeTenantSettings = (tenant) => ({
  id: tenant.id,
  schoolName: tenant.schoolName,
  subdomain: tenant.subdomain,
  logoUrl: tenant.logoUrl || '',
  primaryColor: tenant.primaryColor,
  secondaryColor: tenant.secondaryColor,
  address: tenant.address || '',
  contactEmail: tenant.contactEmail || '',
  contactPhone: tenant.contactPhone || '',
  website: tenant.website || '',
  academicYear: tenant.academicYear || '2026-27',
  status: tenant.status,
  plan: tenant.plan,
  maxStudents: tenant.maxStudents,
  enabledFeatures: tenant.enabledFeatures || null,
  features: PLAN_LIMITS.getEffectiveFeatures(tenant)
});

// GET /api/v1/admin/dashboard - Retrieve admin dashboard metrics
router.get(
  '/dashboard',
  auth,
  checkPermission('manage:school'),
  async (req, res, next) => {
    try {
      const tenantId = req.tenantId || req.user.tenantId;
      
      // 1. Total Students
      const totalStudents = await Student.countDocuments({ tenantId });
      
      // 2. Active Teachers
      const activeTeachers = await Staff.countDocuments({ tenantId, status: 'active' });

      // 3. Total Classes Configured
      const totalClasses = await Class.countDocuments({ tenantId });

      // 4. Daily Attendance (percentage)
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      const presentCount = await Attendance.countDocuments({
        tenantId,
        date: { $gte: startOfDay, $lte: endOfDay },
        status: { $in: ['present', 'late'] }
      });
      
      let attendancePercentage = "0.0";
      if (totalStudents > 0) {
        attendancePercentage = ((presentCount / totalStudents) * 100).toFixed(1);
      }

      // 5. Fees Collected (Current Month)
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      
      const fees = await Fee.find({
        tenantId,
        status: 'paid',
        paymentDate: { $gte: startOfMonth }
      });
      
      const feesCollected = fees.reduce((sum, fee) => sum + fee.amount, 0);
      
      let formattedFees = `₹${feesCollected.toLocaleString('en-IN')}`;
      if (feesCollected >= 100000) {
        formattedFees = `₹${(feesCollected / 100000).toFixed(1)}L`;
      } else if (feesCollected >= 1000) {
        formattedFees = `₹${(feesCollected / 1000).toFixed(1)}K`;
      }

      // 6. Recent Student Admissions
      const recentStudents = await Student.find({ tenantId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('classId', 'name');

      // 7. Recent Announcements
      const recentAnnouncements = await Announcement.find({ tenantId })
        .sort({ created_at: -1, createdAt: -1 })
        .limit(4);

      res.status(200).json({
        success: true,
        data: {
          totalStudents,
          activeTeachers,
          totalClasses,
          attendancePercentage,
          feesCollected: formattedFees,
          feesCollectedRaw: feesCollected,
          recentStudents,
          recentAnnouncements
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/admin/settings - Retrieve the logged-in admin's OWN school settings
// The tenant is always resolved from the authenticated user (req.user.tenantId),
// never from the request, so a school admin can only ever see their own school.
router.get(
  '/settings',
  auth,
  checkPermission('manage:school'),
  async (req, res, next) => {
    try {
      const tenantId = req.user.tenantId;
      if (!tenantId) {
        return res.status(400).json({
          success: false,
          error: 'Your account is not associated with a school.'
        });
      }

      const tenant = await Tenant.findById(tenantId);
      if (!tenant) {
        return res.status(404).json({
          success: false,
          error: 'School not found.'
        });
      }

      res.status(200).json({
        success: true,
        data: serializeTenantSettings(tenant)
      });
    } catch (error) {
      next(error);
    }
  }
);

// PUT /api/v1/admin/settings - Update the logged-in admin's OWN school settings
// (profile, branding colours, contact details and academic year).
// Plan, status, subdomain and module overrides stay Super-Admin controlled
// and are deliberately NOT writable here.
router.put(
  '/settings',
  auth,
  checkPermission('manage:school'),
  async (req, res, next) => {
    try {
      const tenantId = req.user.tenantId;
      if (!tenantId) {
        return res.status(400).json({
          success: false,
          error: 'Your account is not associated with a school.'
        });
      }

      const tenant = await Tenant.findById(tenantId);
      if (!tenant) {
        return res.status(404).json({
          success: false,
          error: 'School not found.'
        });
      }

      const {
        schoolName,
        logoUrl,
        primaryColor,
        secondaryColor,
        address,
        contactEmail,
        contactPhone,
        website,
        academicYear
      } = req.body;

      const hexColor = /^#[0-9a-fA-F]{6}$/;
      if (primaryColor !== undefined && !hexColor.test(primaryColor)) {
        return res.status(400).json({ success: false, error: 'primaryColor must be a valid hex colour (e.g. #1e3a8a).' });
      }
      if (secondaryColor !== undefined && !hexColor.test(secondaryColor)) {
        return res.status(400).json({ success: false, error: 'secondaryColor must be a valid hex colour (e.g. #d97706).' });
      }
      if (contactEmail !== undefined && contactEmail !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
        return res.status(400).json({ success: false, error: 'contactEmail must be a valid email address.' });
      }

      if (schoolName !== undefined && String(schoolName).trim() !== '') tenant.schoolName = String(schoolName).trim();
      if (logoUrl !== undefined) tenant.logoUrl = logoUrl;
      if (primaryColor !== undefined) tenant.primaryColor = primaryColor;
      if (secondaryColor !== undefined) tenant.secondaryColor = secondaryColor;
      if (address !== undefined) tenant.address = address;
      if (contactEmail !== undefined) tenant.contactEmail = contactEmail;
      if (contactPhone !== undefined) tenant.contactPhone = contactPhone;
      if (website !== undefined) tenant.website = website;
      if (academicYear !== undefined && String(academicYear).trim() !== '') tenant.academicYear = String(academicYear).trim();

      await tenant.save();

      res.status(200).json({
        success: true,
        message: 'School settings updated successfully.',
        data: serializeTenantSettings(tenant)
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/admin/attendance/summary - School-wide attendance report for one day
// Query params: date (YYYY-MM-DD, default today), classId (optional), section (optional)
// Returns overall totals, a per-class/section breakdown, the absent-student list
// for the day, and a 7-day overall trend ending on the requested date.
router.get(
  '/attendance/summary',
  auth,
  checkPermission('manage:school'),
  async (req, res, next) => {
    try {
      const tenantId = req.tenantId || req.user.tenantId;
      const { date, classId, section } = req.query;

      const queryDate = date ? new Date(date) : new Date();
      if (Number.isNaN(queryDate.getTime())) {
        return res.status(400).json({ success: false, error: 'Invalid date. Use YYYY-MM-DD format.' });
      }
      const startOfDay = new Date(queryDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(queryDate);
      endOfDay.setHours(23, 59, 59, 999);

      // Active roster for the school (optionally narrowed to one class/section)
      const studentFilter = { tenantId, status: 'active' };
      if (classId) studentFilter.classId = classId;
      if (section) studentFilter.section = section;
      const students = await Student.find(studentFilter).populate('classId', 'name');
      const totalStudents = students.length;
      const studentById = new Map(students.map(s => [s._id.toString(), s]));

      // Attendance records for the requested day
      const records = await Attendance.find({
        tenantId,
        date: { $gte: startOfDay, $lte: endOfDay }
      });

      let present = 0;
      let absent = 0;
      let late = 0;
      const absentStudents = [];
      const classBuckets = new Map();

      const bucketFor = (student) => {
        const className = student.classId?.name || 'Class';
        const key = `${student.classId?._id || student.classId}_${student.section}`;
        if (!classBuckets.has(key)) {
          classBuckets.set(key, {
            classId: student.classId?._id || student.classId,
            className,
            section: student.section,
            total: 0,
            present: 0,
            absent: 0,
            late: 0,
            marked: 0
          });
        }
        return classBuckets.get(key);
      };

      students.forEach(student => {
        bucketFor(student).total += 1;
      });

      records.forEach(record => {
        const student = studentById.get(record.studentId.toString());
        if (!student) return; // record belongs to a filtered-out / inactive student
        const bucket = bucketFor(student);
        bucket.marked += 1;
        if (record.status === 'present') { present += 1; bucket.present += 1; }
        else if (record.status === 'late') { late += 1; bucket.late += 1; }
        else if (record.status === 'absent') {
          absent += 1;
          bucket.absent += 1;
          absentStudents.push({
            _id: student._id,
            name: student.name,
            admissionNo: student.admissionNo,
            className: student.classId?.name || 'Class',
            section: student.section,
            parentPhone: student.parentPhone
          });
        }
      });

      const marked = present + absent + late;
      const percentage = totalStudents > 0
        ? (((present + late) / totalStudents) * 100).toFixed(1)
        : '0.0';

      const byClass = Array.from(classBuckets.values())
        .map(bucket => ({
          ...bucket,
          unmarked: bucket.total - bucket.marked,
          percentage: bucket.total > 0
            ? (((bucket.present + bucket.late) / bucket.total) * 100).toFixed(1)
            : '0.0'
        }))
        .sort((a, b) => a.className.localeCompare(b.className) || a.section.localeCompare(b.section));

      // 7-day trend (overall school percentage, ending on the requested date)
      const trendStart = new Date(startOfDay);
      trendStart.setDate(trendStart.getDate() - 6);
      const trendRecords = await Attendance.find({
        tenantId,
        date: { $gte: trendStart, $lte: endOfDay }
      });
      const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const trendMap = new Map();
      for (let i = 0; i < 7; i++) {
        const day = new Date(trendStart);
        day.setDate(day.getDate() + i);
        trendMap.set(dayKey(day), {
          date: day.toISOString().split('T')[0],
          present: 0,
          absent: 0,
          late: 0,
          marked: 0
        });
      }
      trendRecords.forEach(record => {
        const entry = trendMap.get(dayKey(new Date(record.date)));
        if (!entry) return;
        entry.marked += 1;
        if (record.status === 'present') entry.present += 1;
        else if (record.status === 'late') entry.late += 1;
        else if (record.status === 'absent') entry.absent += 1;
      });
      const allActiveCount = await Student.countDocuments({ tenantId, status: 'active' });
      const trend = Array.from(trendMap.values()).map(entry => ({
        ...entry,
        percentage: allActiveCount > 0
          ? (((entry.present + entry.late) / allActiveCount) * 100).toFixed(1)
          : '0.0'
      }));

      res.status(200).json({
        success: true,
        data: {
          date: startOfDay.toISOString().split('T')[0],
          totalStudents,
          marked,
          present,
          absent,
          late,
          unmarked: totalStudents - marked,
          percentage,
          byClass,
          absentStudents: absentStudents.slice(0, 500),
          trend
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
