# 🚀 Quick Test Guide - Connector System

## ⚡ 5-Minute Test

Follow these steps to test your complete Connector System end-to-end!

---

## Step 1: Start Backend API (Terminal 1)

```bash
cd /Users/bindu/repos/synteraiq-engine
source venv/bin/activate
uvicorn api_gateway.main:app --host 0.0.0.0 --port 8000
```

**Verify**: Visit http://localhost:8000/health
Should show: `{"status":"healthy",...}`

---

## Step 2: Start Frontend (Terminal 2)

```bash
cd /Users/bindu/repos/synteraiq-ui
npm run dev
```

**Verify**: Visit http://localhost:3000
Should show the admin dashboard

---

## Step 3: Navigate to Connectors

Open in your browser:
```
http://localhost:3000/connectors
```

You should see:
- ✅ Landing page with features
- ✅ "Browse Marketplace" button
- ✅ "My Connections" button
- ✅ Preview of available connectors

---

## Step 4: Browse Marketplace

Click **"Browse Marketplace"** or go to:
```
http://localhost:3000/connectors/marketplace
```

You should see:
- ✅ Slack connector card
- ✅ Search bar
- ✅ Category tabs
- ✅ "Connect" button on each card

---

## Step 5: Setup Slack Connection

1. Click **"Connect"** on the Slack connector
2. Modal opens
3. Fill in:
   - **Name**: "My Slack Test"
   - **Webhook URL**: Your Slack webhook (from `test_slack_simple.py`)
4. Click **"Test Connection"**
5. Should show: ✅ "Connection successful!"
6. Click **"Create Connection"**
7. Success toast appears
8. Redirects to connections page

**Your Slack webhook URL** (from earlier testing):
```
https://hooks.slack.com/services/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
```

---

## Step 6: View Your Connections

You're now on:
```
http://localhost:3000/connectors/connections
```

You should see:
- ✅ Card with "My Slack Test"
- ✅ Status: Active (green check)
- ✅ "Run Action" button
- ✅ Actions menu (⋮)

---

## Step 7: Execute an Action

1. Click **"Run Action"** button
2. Modal opens showing available actions:
   - Post Message
   - Post Rich Message
   - Post Notification
   - Post Workflow Update
3. Click on **"Post Message"**
4. Enter in "text" parameter:
   ```
   🎉 Hello from the UI! This is a test message.
   ```
5. Click **"Execute"**
6. Should show: ✅ "Message posted successfully"

---

## Step 8: Check Slack! 🎊

**Open your Slack channel** - You should see your test message!

If you see the message in Slack:
- ✅ Backend API working
- ✅ Frontend UI working
- ✅ Connector framework working
- ✅ End-to-end flow complete!

---

## 🎯 Success Criteria

### Backend ✅
- [x] API server running on port 8000
- [x] Health check passing
- [x] Connector endpoints responding
- [x] Database connected

### Frontend ✅
- [x] Dev server running on port 3000
- [x] Pages loading
- [x] Components rendering
- [x] API calls working

### Integration ✅
- [x] Marketplace loads connectors
- [x] Setup dialog works
- [x] Connections page shows instances
- [x] Actions can be executed
- [x] Messages appear in Slack!

---

## 🐛 Troubleshooting

### Backend Not Starting?
```bash
# Check if port 8000 is in use
lsof -i :8000

# Kill existing process
kill -9 <PID>

# Restart
uvicorn api_gateway.main:app --host 0.0.0.0 --port 8000
```

### Frontend Not Starting?
```bash
# Check if port 3000 is in use
lsof -i :3000

# Kill and restart
kill -9 <PID>
npm run dev
```

### API Calls Failing?
1. Check browser console for errors
2. Open Network tab in DevTools
3. Verify API URL in `.env.local`:
   ```bash
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```
4. Restart frontend: `npm run dev`

### Authentication Issues?
1. Make sure you're logged in
2. Check JWT token in localStorage
3. Try logging out and back in

### Connector Not Appearing?
1. Check backend logs
2. Verify database migration: `alembic current`
3. Re-seed connector: `python scripts/seed_slack_connector.py`

---

## 📸 Expected Screenshots

### 1. Landing Page
- Hero section with "Connectors" title
- 3 feature cards
- Quick links section
- Available connectors preview

### 2. Marketplace
- Grid of connector cards
- Search bar at top
- Category tabs
- Slack connector visible

### 3. Setup Dialog
- Modal with connector name
- Input fields for credentials
- Test and Create buttons
- Success/error feedback

### 4. My Connections
- Grid of connection cards
- Status indicators
- Action buttons
- Dropdown menus

### 5. Action Executor
- List of available actions
- Parameter input fields
- Execute button
- Results display

---

## 🎬 Video Test Flow

Record a quick video of:
1. Opening marketplace
2. Clicking on Slack
3. Entering webhook URL
4. Testing connection
5. Creating connection
6. Viewing in connections page
7. Executing "Post Message" action
8. Showing Slack message received

This is your demo! 🎥

---

## 📊 Test Results Template

```
Date: ___________
Tester: ___________

Backend API:
[ ] Running on port 8000
[ ] Health check passing
[ ] /connectors/definitions returns data
[ ] /connectors/instances returns data

Frontend UI:
[ ] Running on port 3000
[ ] Landing page loads
[ ] Marketplace loads
[ ] Connections page loads

End-to-End:
[ ] Can browse marketplace
[ ] Can setup new connection
[ ] Test connection works
[ ] Connection appears in list
[ ] Can execute action
[ ] Message appears in Slack

Issues Found:
_________________________________
_________________________________

Notes:
_________________________________
_________________________________
```

---

## 🚀 Next Steps After Testing

### If Everything Works ✅
1. Celebrate! 🎉
2. Add more connectors (Google Drive, Email, etc.)
3. Build workflow integrations
4. Add scheduled syncs
5. Implement webhooks

### If Issues Found 🐛
1. Check browser console
2. Check API logs
3. Verify database state
4. Review error messages
5. Check this troubleshooting guide

---

## 📞 Support Resources

- **Backend Docs**: `/Users/bindu/repos/synteraiq-engine/SERVER_RUNNING_SUCCESS.md`
- **Frontend Docs**: `/Users/bindu/repos/synteraiq-ui/CONNECTOR_UI_COMPLETE.md`
- **API Docs**: http://localhost:8000/docs
- **Test Script**: `/Users/bindu/repos/synteraiq-engine/test_slack_simple.py`

---

**Ready to test?** Start with Step 1! 🚀

**Good luck!** 🍀

