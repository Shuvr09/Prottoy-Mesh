"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Bed,
  Search,
  Plus,
  Users,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  Settings,
  User,
  Calendar,
  MapPin,
  Trash2,
  Eye,
} from "lucide-react"

export default function BedManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterWard, setFilterWard] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [selectedBed, setSelectedBed] = useState(null)
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false)

  // Sample bed data
  const bedsData = [
    {
      id: "B001",
      roomNumber: "101",
      ward: "General",
      floor: 1,
      status: "occupied",
      patient: {
        name: "John Smith",
        id: "P001",
        admissionDate: "2024-01-15",
        condition: "Post Surgery Recovery",
        age: 45,
        gender: "Male",
        phone: "+1-555-0123",
      },
      bedType: "general",
      lastCleaned: "2024-01-16 08:00",
      notes: "Patient requires assistance with mobility",
    },
    {
      id: "B002",
      roomNumber: "102",
      ward: "General",
      floor: 1,
      status: "available",
      bedType: "general",
      lastCleaned: "2024-01-16 10:30",
    },
    {
      id: "B003",
      roomNumber: "201",
      ward: "ICU",
      floor: 2,
      status: "occupied",
      patient: {
        name: "Sarah Johnson",
        id: "P002",
        admissionDate: "2024-01-14",
        condition: "Critical Care",
        age: 62,
        gender: "Female",
        phone: "+1-555-0124",
      },
      bedType: "icu",
      lastCleaned: "2024-01-16 06:00",
      notes: "Requires continuous monitoring",
    },
    {
      id: "B004",
      roomNumber: "103",
      ward: "General",
      floor: 1,
      status: "maintenance",
      bedType: "general",
      lastCleaned: "2024-01-15 14:00",
      notes: "Equipment maintenance scheduled",
    },
    {
      id: "B005",
      roomNumber: "301",
      ward: "Private",
      floor: 3,
      status: "reserved",
      bedType: "private",
      lastCleaned: "2024-01-16 09:00",
      notes: "Reserved for VIP patient arrival",
    },
    {
      id: "B006",
      roomNumber: "104",
      ward: "General",
      floor: 1,
      status: "available",
      bedType: "semi-private",
      lastCleaned: "2024-01-16 11:00",
    },
  ]

  const stats = {
    total: bedsData.length,
    occupied: bedsData.filter((bed) => bed.status === "occupied").length,
    available: bedsData.filter((bed) => bed.status === "available").length,
    maintenance: bedsData.filter((bed) => bed.status === "maintenance").length,
    reserved: bedsData.filter((bed) => bed.status === "reserved").length,
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800 border-green-200"
      case "occupied":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "maintenance":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "reserved":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "available":
        return <CheckCircle className="w-4 h-4" />
      case "occupied":
        return <User className="w-4 h-4" />
      case "maintenance":
        return <Settings className="w-4 h-4" />
      case "reserved":
        return <Clock className="w-4 h-4" />
      default:
        return <AlertCircle className="w-4 h-4" />
    }
  }

  const filteredBeds = bedsData.filter((bed) => {
    const matchesSearch =
      bed.roomNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bed.ward.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bed.patient?.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesWard = filterWard === "all" || bed.ward.toLowerCase() === filterWard.toLowerCase()
    const matchesStatus = filterStatus === "all" || bed.status === filterStatus

    return matchesSearch && matchesWard && matchesStatus
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-blue-900">Bed Management</h1>
            <p className="text-blue-600 mt-1">Monitor and manage hospital bed availability</p>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Add New Bed
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Total Beds</p>
                  <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Bed className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Available</p>
                  <p className="text-2xl font-bold text-green-700">{stats.available}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Occupied</p>
                  <p className="text-2xl font-bold text-blue-700">{stats.occupied}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-600 font-medium">Maintenance</p>
                  <p className="text-2xl font-bold text-orange-700">{stats.maintenance}</p>
                </div>
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Settings className="w-5 h-5 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">Reserved</p>
                  <p className="text-2xl font-bold text-purple-700">{stats.reserved}</p>
                </div>
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="border-blue-200">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
                  <Input
                    placeholder="Search by room, ward, or patient name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-blue-200 focus:border-blue-400"
                  />
                </div>
              </div>
              <Select value={filterWard} onValueChange={setFilterWard}>
                <SelectTrigger className="w-full md:w-48 border-blue-200">
                  <SelectValue placeholder="Filter by Ward" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Wards</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="icu">ICU</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full md:w-48 border-blue-200">
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="occupied">Occupied</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="reserved">Reserved</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Beds Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBeds.map((bed) => (
            <Card key={bed.id} className="border-blue-200 hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bed className="w-5 h-5 text-blue-600" />
                    <CardTitle className="text-lg text-blue-900">Room {bed.roomNumber}</CardTitle>
                  </div>
                  <Badge className={`${getStatusColor(bed.status)} flex items-center gap-1`}>
                    {getStatusIcon(bed.status)}
                    {bed.status.charAt(0).toUpperCase() + bed.status.slice(1)}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-blue-600">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {bed.ward} Ward, Floor {bed.floor}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-blue-600">Bed Type:</span>
                  <Badge variant="outline" className="border-blue-200 text-blue-700">
                    {bed.bedType.charAt(0).toUpperCase() + bed.bedType.slice(1)}
                  </Badge>
                </div>

                {bed.patient && (
                  <div className="bg-blue-50 p-3 rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-blue-900">{bed.patient.name}</span>
                      <Badge variant="outline" className="text-xs border-blue-200 text-blue-600">
                        {bed.patient.id}
                      </Badge>
                    </div>
                    <div className="text-sm text-blue-700 space-y-1">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        Admitted: {new Date(bed.patient.admissionDate).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-2">
                        <Activity className="w-3 h-3" />
                        {bed.patient.condition}
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="w-3 h-3" />
                        {bed.patient.age}y, {bed.patient.gender}
                      </div>
                    </div>
                  </div>
                )}

                <div className="text-xs text-blue-600">Last cleaned: {new Date(bed.lastCleaned).toLocaleString()}</div>

                {bed.notes && (
                  <div className="text-xs text-blue-700 bg-blue-50 p-2 rounded">
                    <strong>Notes:</strong> {bed.notes}
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50 bg-transparent"
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    View
                  </Button>
                  {bed.status === "available" && (
                    <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          className="flex-1 bg-blue-600 hover:bg-blue-700"
                          onClick={() => setSelectedBed(bed)}
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          Assign
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle className="text-blue-900">
                            Assign Patient to Bed {selectedBed?.roomNumber}
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="patientName" className="text-blue-700">
                              Patient Name
                            </Label>
                            <Input id="patientName" placeholder="Enter patient name" className="border-blue-200" />
                          </div>
                          <div>
                            <Label htmlFor="patientId" className="text-blue-700">
                              Patient ID
                            </Label>
                            <Input id="patientId" placeholder="Enter patient ID" className="border-blue-200" />
                          </div>
                          <div>
                            <Label htmlFor="condition" className="text-blue-700">
                              Medical Condition
                            </Label>
                            <Input id="condition" placeholder="Enter condition" className="border-blue-200" />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label htmlFor="age" className="text-blue-700">
                                Age
                              </Label>
                              <Input id="age" type="number" placeholder="Age" className="border-blue-200" />
                            </div>
                            <div>
                              <Label htmlFor="gender" className="text-blue-700">
                                Gender
                              </Label>
                              <Select>
                                <SelectTrigger className="border-blue-200">
                                  <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="male">Male</SelectItem>
                                  <SelectItem value="female">Female</SelectItem>
                                  <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="phone" className="text-blue-700">
                              Phone Number
                            </Label>
                            <Input id="phone" placeholder="Enter phone number" className="border-blue-200" />
                          </div>
                          <div>
                            <Label htmlFor="notes" className="text-blue-700">
                              Notes
                            </Label>
                            <Textarea id="notes" placeholder="Additional notes..." className="border-blue-200" />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              className="flex-1 border-blue-200 text-blue-600 bg-transparent"
                              onClick={() => setIsAssignDialogOpen(false)}
                            >
                              Cancel
                            </Button>
                            <Button className="flex-1 bg-blue-600 hover:bg-blue-700">Assign Patient</Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                  {bed.status === "occupied" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 border-red-200 text-red-600 hover:bg-red-50 bg-transparent"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Discharge
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredBeds.length === 0 && (
          <Card className="border-blue-200">
            <CardContent className="p-8 text-center">
              <Bed className="w-12 h-12 text-blue-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-blue-900 mb-2">No beds found</h3>
              <p className="text-blue-600">Try adjusting your search or filter criteria.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
