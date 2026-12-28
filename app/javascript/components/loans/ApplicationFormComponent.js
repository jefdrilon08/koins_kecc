import React from 'react';
import $ from 'jquery';
import moment from 'moment';
import Select from 'react-select';
import Resizer from 'react-image-file-resizer';
import Modal from 'react-modal';

import SkCubeLoading from '../SkCubeLoading';
import ErrorDisplay from '../ErrorDisplay';
import ApplicationFormFinancialInformation from './ApplicationFormFinancialInformation';
import ApplicationFormCLIPBeneficiary from './ApplicationFormCLIPBeneficiary';
import ApplicationFormProjectType from './ApplicationFormProjectType';
import ApplicationTransferOption from './ApplicationTransferOption';
import ApplicationFormActiveLoans from './ApplicationFormActiveLoans';
import { getCoMakerLabel, getCoMakerTotal, getCoMakerRemainingAmount, canAddMoreCoMakers, normalizeAmount } from './co_maker_utils';

export default class ApplicationFormComponent extends React.Component {
  constructor(props) {
    super(props);

    this.state  = {
      isLoading: true,
      isSaving: false,
      isActive: false,
      coMakers: [],
      loanProducts: [],
      loanProductTypes: [],
      loanProductTagging: [],
      currentLoanProductId: "",
      currentLoanProductTypeId: "",
      projectTypeCategories: [],
      projectTypes: [],
      optionTransfer: [],
      TransferOptions: [],
      currentProjectTypeCategoryId: "",
      currentBankTransferId: "",
      data: false,
      coMakerProfilePicture: false,
      coMakerThreeProfilePicture: false,
      memberMobileNumber: "",
      isMobileNumberValid: false,
      mobileNumberMaxLength: false,
      isMobileNumberExist: false,
      paymentType: "",
      subType: "",
//<<<<<<< active_loans_accounting_etry
     paidLoansFromChild: [],
//      errors: false
//=======
      errors: false,
      coMakerEntries: [],
      selectedCoMakerId: null,
      coMakerAmount: "",
      coMakersError: null,
      pbErrorOn: null,
//>>>>>>> master
    };
  }

  componentDidMount() {
    var context = this;

  // Kunin ang paid_loans data mula sa #react-root
var paidLoansFetch = document.getElementById("react-root")?.dataset?.paidLoansData;

// Siguraduhin na may laman bago i-parse
if (paidLoansFetch) {
  try {
    paidLoansFetch = JSON.parse(paidLoansFetch);
  } catch (e) {
    console.error("Error parsing paid_loans_data:", e);
    paidLoansFetch = [];
  }
} else {
  paidLoansFetch = [];
}

// I-console log
console.log("RAW paid_loans_data:", paidLoansFetch);


this.setState({ paidLoansFromChild: paidLoansFetch || [] });

    var data  = {
      id: this.props.id,
      member_id: this.props.memberId
    }

//<<<<<<< active_loans_accounting_etry

    // Fetch active loans for member
$.ajax({
  url: "/loans/active_loans",
  data: { member_id: this.props.memberId },
  method: 'GET',
  success: (response) => {
    if (response.message === "ok") {
      this.setState({ activeLoans: response.loans });
    } else {
      console.warn("Failed to fetch active loans:", response.message);
    }
  },
  error: (err) => console.error(err)
});
//=======
    this.loadAllMembers();
//>>>>>>> master


    // Fetch co_makers
    // $.ajax({
    //   url: "/api/v1/members/member_co_makers",
    //   data: {
    //     id: context.props.memberId
    //   },
    //   method: 'GET',
    //   success: function(response) {
    //     console.log(response);
    //     context.setState({
    //       coMakers: response.co_makers
    //     });
    //   },
    //   error: function(response) {
    //     console.log(response);
    //   }
    // });

    // Fetch loan_products
    $.ajax({
      url: "/api/v1/members/member_loan_products",
      data: {
        id: context.props.memberId
      },
      method: 'GET',
      success: function(response) {
        console.log("Got Loan Products",response);
        // console.log(response);
        console.log(context.state.data);
        // Set currentLoanProductId
        var data  = context.state.data;

        context.setState({
          loanProducts: response.loan_products,
          data: data
        });
      },
      error: function(response) {
        console.log(response);
      }
    });

    // Fetch loan_product_types
    $.ajax({
      url: "/api/loan_product_types",
      data: {
        loan_product_id: context.state.currentLoanProductId
      },
      method: 'GET',
      success: function(response) {
        console.log("Got Loan Product Types",response);
        // console.log(response);
        
        var data = context.state.data;

        context.setState({
          loanProductTypes: response.loan_product_types
        });
      }
    });

    // Fetch loan_product_tagging
    $.ajax({
      url: "/api/loan_product_taggings",
      data: {
        loan_product_id: context.state.currentLoanProductId
      },
      method: 'GET',
      success: function(response) {
        console.log("Got Loan Product Types",response);
        // console.log(response);
        
        var data = context.state.data;

        context.setState({
          loanProductTagging: response.loan_product_taggingg
        });
      }
    });

    // Fetch member_mobile_number
    $.ajax({
      url: "/api/v1/members/member_mobile_number",
      data: {
        id: context.props.memberId
      },
      method: 'GET',
      success: function(response) {
        // console.log("Got Member Mobile Number");
        // console.log(response.mobile_number);
        var mobile_number = response.mobile_number
        mobile_number = mobile_number.replace(/[&\/\\#,\-\_()$~%.'":*?<>{}]/g, '');


        if(mobile_number.substring(0,3) == "639"){
          context.setState({
            mobileNumberMaxLength: 12
          });
        }
        else if(mobile_number.substring(0,4) == "+639"){
          context.setState({
            mobileNumberMaxLength: 13
          });
        }
        else if(mobile_number.substring(0,2) == "09"){
          context.setState({
            mobileNumberMaxLength: 11
          });
        }
        else if(mobile_number.substring(0,1) == "9"){
          context.setState({
            mobileNumberMaxLength: 10
          });
        }

        var regex = /((\+63)|0|63|)[.\- ]?9[0-9]{2}[.\- ]?[0-9]{3}[.\- ]?[0-9]{4}/
        if(regex.test(mobile_number)){
          let mobileNumberExist = context.getMobileNumberExist(mobile_number); // check if mobile number is exist
          // console.log("isMobileNumberExist: ", context.state.isMobileNumberExist);
          if(!mobileNumberExist){
            context.setState({
              isMobileNumberValid: true
            });
          }
          // context.setState({
          //   isMobileNumberValid: true
          // });
        }
        else{
          context.setState({
            isMobileNumberValid: false
          });
        }

        context.setState({
          memberMobileNumber: mobile_number,
        });
      },
      error: function(response) {
        console.log(response);
      }
    });

    $.ajax({
      url: "/api/v1/loans/fetch",
      data: data,
      method: 'GET',
      success: function(response) {
        console.log(response);
        var currentProjectTypeCategoryId  = context.state.currentProjectTypeCategoryId;
        var currentBankTransferId         = context.state.currentBankTransferId;
        var projectTypes                  = [];
        var TransferOptions               = [];

        if(response.loan.project_type_id) {
          for(var i = 0; i < response.project_type_categories.length; i++) {
            for(var j = 0; j < response.project_type_categories[i].project_types.length; j++) {
              if(response.loan.project_type_id == response.project_type_categories[i].project_types[j].id) {
                currentProjectTypeCategoryId  = response.project_type_categories[i].id;
                projectTypes                  = response.project_type_categories[i].project_types; 
                console.log("projectTypes to be loaded:");
                console.log(projectTypes);
              }
            }
          }
        }
        if(response.loan.bank_id) {
          for(var i = 0; i < response.transfer_option.length; i++) {
            for(var j = 0; j < response.transfer_option[i].bank_transfers.length; j++) {
              if(response.loan.bank_id == response.transfer_option[i].bank_transfers[j].id) {
                currentBankTransferId = response.transfer_option[i].id;
                TransferOptions       = response.transfer_option[i].bank_transfers;
                console.log("Bank Transfer to be loaded:");
                console.log(TransferOptions);
              }
            }
          }
        }

        context.setState({
          isLoading: false,
          data: response.loan,
          projectTypeCategories: response.project_type_categories,
          optionTransfer: response.transfer_option,
          projectTypes: projectTypes,
          TransferOptions: TransferOptions,
          currentProjectTypeCategoryId: currentProjectTypeCategoryId,
          currentBankTransferId: currentBankTransferId,
          coMakerProfilePicture: response.loan.co_maker_relative_profile_picture_url,
          coMakerThreeProfilePicture: response.loan.co_maker_non_relative_profile_picture_url,
          }, () => {
          context.syncSelectedCoMakers();
          context.enforceCoMakerLimit();
         });
      },
      error: function(response) {
        console.log(response);
        alert("Something went wrong when fetching loan");
      }
    });
  }

  // ===== Co-maker Limit Helpers =====

  // Selected Loan Product from list
  getSelectedLoanProduct = () => {
    const { loanProducts, data } = this.state;
    if (!data || !data.loan_product_id) return null;
    return loanProducts.find(p => String(p.id) === String(data.loan_product_id)) || null;
  };

  hasName = (prod, text) => !!prod?.name && new RegExp(text, "i").test(prod.name);

  // Rules:
  // - Real Estate / Vehicle => 0 co-makers
  // - Unified Mega Loan     => 3 co-makers
  // - others                => 2 co-makers
  computeMaxCoMakersAllowed = () => {
    const prod = this.getSelectedLoanProduct();
    if (!prod) return 2;
    if (this.hasName(prod, "real\\s*estate") || this.hasName(prod, "vehicle")) return 0;
    if (this.hasName(prod, "^\\s*unified\\s+mega\\s+loan\\s*$")) return 3;
    return 2;
  };

  // Principal Borrower (PB) rules by loan product
  computeMaxPrincipalBorrowersAllowed = () => {
    const prod = this.getSelectedLoanProduct();
    // Default when nothing selected
    if (!prod) return 2;

    // No PB needed for these
    if (this.hasName(prod, "real\\s*estate") || this.hasName(prod, "vehicle")) return 0;

    // Unified Mega Loan → 3 PB max
    if (this.hasName(prod, "^\\s*unified\\s+mega\\s+loan\\s*$")) return 3;

    // Others → 2 PB max
    return 2;
  };


  // Is a loan product selected?
  hasSelectedLoanProduct = () => {
    const d = this.state.data || {};
    const id = d.loan_product_id;
    return !!id && id !== "" && id !== "-1";
  };

  // Human-readable requirement banner
  getCoMakerRequirementMessage = () => {
    if (!this.hasSelectedLoanProduct()) return null;

    const max = this.computeMaxCoMakersAllowed();
    if (max === 0) return "No co-maker is required for this loan.";
    if (max === 1) return "This loan requires 1 co-maker.";
    if (max === 2) return "This loan requires up to 2 co-makers.";
    if (max === 3) return "This loan requires up to 3 co-makers.";
    return "";
  };

  enforceCoMakerLimit = () => {
  this.setState({ coMakersError: this.computeCoMakersError() });
  };


  // helper to read active loan product Principal Borrower count for a member 
  // fetchPBActiveCountForProduct(memberId, loanProductId) {
  // return new Promise((resolve) => {
  //   if (!memberId || !loanProductId) {
  //     console.warn("fetchPBActiveCountForProduct called with missing params:", { memberId, loanProductId });
  //     return resolve(0);
  //   }

  //   $.ajax({
  //     url: `/api/v1/members/${memberId}/principal_borrowers_active_count`,
  //     method: 'GET',
  //     data: { loan_product_id: loanProductId },
  //     success: (resp) => {
  //       resolve(resp?.active_count ?? 0);
  //     },
  //     error: (err) => {
  //       resolve(0);
  //       }
  //       });
  //     });
  //   }

  fetchPBActiveCountForProduct(memberId, loanProductId) {
  return new Promise((resolve) => {
    if (!memberId || !loanProductId) {
      console.warn("fetchPBActiveCountForProduct called with missing params:", { memberId, loanProductId });
      return resolve(0);
    }

    console.log("fetchPBActiveCountForProduct Request:", {
      memberId,
      loanProductId,
      url: `/api/v1/members/${memberId}/principal_borrowers_active_count?loan_product_id=${loanProductId}`,
    });

    $.ajax({
      url: `/api/v1/members/${memberId}/principal_borrowers_active_count`,
      method: "GET",
      data: { loan_product_id: loanProductId },
      success: (resp) => {
        const value = resp?.active_count ?? 0;
        console.log("fetchPBActiveCountForProduct Success:", {
          memberId,
          loanProductId,
          response: resp,
          activeCount: value,
        });
        resolve(value);
      },
      error: (err) => {
        console.error("fetchPBActiveCountForProduct Error:", err);
        resolve(0);
      },
    });
  });
}





  // clear warning if >= 3
    // ===== PB validation & warning (product-aware) =====
    async checkPBAndWarn(memberId, source) {
    if (!memberId) return;

    const pbMax = this.computeMaxPrincipalBorrowersAllowed();
    const loanProductId = this.state.data?.loan_product_id;

    if (pbMax === 0) {
      if (this.state.pbErrorOn === source && this.state.coMakersError?.includes("Principal Borrower")) {
        this.setState({ coMakersError: null, pbErrorOn: null });
      }
      return;
    }

    const count = await this.fetchPBActiveCountForProduct(memberId, loanProductId);

    if (count >= pbMax) {
      const prod = this.getSelectedLoanProduct();
      const prodName = prod?.name || "this loan product";
      const msg = `This member already has ${count} Principal Borrower (active). Maximum for ${prodName} is ${pbMax}.`;
      this.setState({ coMakersError: msg, pbErrorOn: source });
    } else {
      if (this.state.coMakersError?.includes("Principal Borrower") && this.state.pbErrorOn === source) {
        this.setState({ coMakersError: null, pbErrorOn: null });
      }
    }
  }



  // Helpers
  syncSelectedCoMakers = () => {
    const { data } = this.state;
    if (!data || !data.data) return;

    const normalizedEntries = [];
    const savedEntries = Array.isArray(data.data.co_makers) ? data.data.co_makers : [];

    if (savedEntries.length > 0) {
      savedEntries.forEach((entry) => {
        if (!entry) return;

        const id = entry.id ?? entry.value;
        if (id === undefined || id === null) return;

        normalizedEntries.push({
          id,
          name: entry.name || [entry.last_name, [entry.first_name, entry.middle_name].filter(Boolean).join(' ')].filter(Boolean).join(', '),
          label: entry.name || [entry.last_name, [entry.first_name, entry.middle_name].filter(Boolean).join(' ')].filter(Boolean).join(', '),
          identification_number: entry.identification_number || entry.identificationNo || entry.identification_number,
          last_name: entry.last_name || entry.surname || '',
          first_name: entry.first_name || '',
          middle_name: entry.middle_name || '',
          status: entry.status || 'active',
          amount: entry.amount || ''
        });
      });
    } else {
      if (data.data.co_maker_one && (data.data.co_maker_one.id || data.data.co_maker_one.value)) {
        normalizedEntries.push({
          id: data.data.co_maker_one.id || data.data.co_maker_one.value,
          name: data.data.co_maker_one.name || [data.data.co_maker_one.last_name, [data.data.co_maker_one.first_name, data.data.co_maker_one.middle_name].filter(Boolean).join(' ')].filter(Boolean).join(', '),
          label: data.data.co_maker_one.name || [data.data.co_maker_one.last_name, [data.data.co_maker_one.first_name, data.data.co_maker_one.middle_name].filter(Boolean).join(' ')].filter(Boolean).join(', '),
          identification_number: data.data.co_maker_one.identification_number || '',
          last_name: data.data.co_maker_one.last_name || '',
          first_name: data.data.co_maker_one.first_name || '',
          middle_name: data.data.co_maker_one.middle_name || '',
          status: data.data.co_maker_one.status || 'active',
          amount: ''
        });
      }

      if (data.data.co_maker_two) {
        normalizedEntries.push({
          id: data.data.co_maker_two,
          name: data.data.co_maker_two,
          label: data.data.co_maker_two,
          identification_number: '',
          last_name: '',
          first_name: '',
          middle_name: '',
          status: 'active',
          amount: ''
        });
      }

      if (data.data.co_maker_three) {
        normalizedEntries.push({
          id: data.data.co_maker_three,
          name: data.data.co_maker_three,
          label: data.data.co_maker_three,
          identification_number: '',
          last_name: '',
          first_name: '',
          middle_name: '',
          status: 'active',
          amount: ''
        });
      }
    }

    this.setState({ coMakerEntries: normalizedEntries }, () => {
      this.setState({ coMakersError: this.computeCoMakersError() });
    });
  };

  renderErrorDisplay() {
    const fullMessages = [];

    if (this.state.errors?.full_messages && Array.isArray(this.state.errors.full_messages)) {
      fullMessages.push(...this.state.errors.full_messages);
    }

    if (this.state.coMakersError) {
      fullMessages.push(this.state.coMakersError);
    }

    if (fullMessages.length === 0) {
      return null;
    }

    return (
      <ErrorDisplay
        errors={{ full_messages: fullMessages }}
      />
    );
  }

  getMobileNumberExist(mobile_number){
    let context = this;
  
    // Fetch member_mobile_number_exist
    $.ajax({
      url: "/api/v1/members/mobile_number_exist",
      data: {
        mobile_number: mobile_number,
        id: context.props.memberId
      },
      method: 'GET',
      success: function(response) {
        // console.log("Got Member Mobile Number");
        // console.log(response);
        
        var is_mobile_number_exist = response.mobile_number_exist;

        // console.log("UYKAP: ", is_mobile_number_exist);
        context.setState({
          isMobileNumberExist: is_mobile_number_exist,
        });
        
        return is_mobile_number_exist;
      },
      error: function(response) {
        console.log(response);
      }
    });
  }

  updateData(data) {
    this.setState({
      data: data,
      paymentType: data.paymentType || this.state.paymentType,
      subType: data.subType || this.state.subType,
    }, () => {
      this.enforceCoMakerLimit();
    });
  }

  handleDatePrepared(event) {
    var data  = this.state.data;

    data.date_prepared  = event.target.value;

    this.updateData(data);
  }

  handleDateReleased(event) {
    var data  = this.state.data;

    data.date_released  = event.target.value;

    this.updateData(data);
  }

  handlePnNumber(event) {
    var data  = this.state.data;

    data.pn_number  = event.target.value;

    this.updateData(data);
  }

  handleClipNumber(event) {
    var data  = this.state.data;

    data.data.clip_number = event.target.value;

    this.updateData(data);
  }

  handlePrincipal(event) {
    var data  = this.state.data;

    data.principal  = event.target.value;

    this.updateData(data);
  }

  // Old function for Co-makers
  // handleCoMakerThree(event) {
  //   var data  = this.state.data;

  //   data.data.co_maker_three = event.target.value.toUpperCase();

  //   this.updateData(data);
  // }

  // handleCoMakerTwo(event) {
  //   var data = this.state.data;

  //   data.data.co_maker_two = event.target.value.toUpperCase();

  //   this.updateData(data);
  // }

  // handleCoMakerOne(o) {
  //   var data  = this.state.data;

  //   for(var i = 0; i < this.state.coMakers.length; i++) {
  //     if(this.state.coMakers[i].id == o.value) {
  //       data.data.co_maker_one  = this.state.coMakers[i];
  //     }
  //   }

  //   this.updateData(data);
  // }

  
  loadAllMembers() {
    const context = this;
    $.ajax({
      url: "/api/v1/members/get_members",
      method: "GET",
      data: { member_id: this.props.memberId },
      success(response) {
        const members = Array.isArray(response) ? response : [];
        const coMakers = members
          .filter(m => {
            const rawStatus = String(m.status || '').toLowerCase();
            return rawStatus === '' || rawStatus === 'active';
          })
          .map(m => {
            const fullName = [m.last_name, [m.first_name, m.middle_name].filter(Boolean).join(' ')].filter(Boolean).join(', ');
            const displayName = m.name || fullName || `Member ${m.id}`;

            return {
              value: m.id,
              label: `${displayName}${m.identification_number ? ` (${m.identification_number})` : ''}`,
              identification_number: m.identification_number,
              first_name: m.first_name,
              middle_name: m.middle_name,
              last_name: m.last_name,
              status: m.status,
              name: displayName,
            };
          });

        context.setState({ coMakers }, () => {
          context.syncSelectedCoMakers();
        });
      },
      error(err) {
        console.error("Error fetching members:", err);
        context.setState({ coMakers: [] });
      }
    });
  }

  // ===== Co-maker validation =====

  // Single source of truth for "the co-makers that will actually be
  // submitted". The co-maker COUNT cap has been removed (any number of
  // co-makers can be added, as long as their amounts sum to the loan
  // principal) — this simply returns the full list. Kept as a helper so
  // totals/remaining-target/save-payload all continue to read from one
  // place rather than three independently.
  getEffectiveCoMakerEntries = () => this.state.coMakerEntries;

  computeCoMakersError = (options = {}) => {
    if (!this.hasSelectedLoanProduct()) return null;

    const { includeAmountRequirement = false } = options;
    const selectedIds = this.state.coMakerEntries
      .map(entry => String(entry.id))
      .filter(Boolean);
    const max = this.computeMaxCoMakersAllowed();
    const loanAmount = normalizeAmount(this.state.data?.principal);
    const accumulatedAmount = normalizeAmount(getCoMakerTotal(this.getEffectiveCoMakerEntries()));
    const remainingTarget = Math.max(0, loanAmount - accumulatedAmount);
    const tolerance = 0.01;

    // Borrower cannot be a co-maker
    const borrowerId = String(this.props.memberId);
    if (selectedIds.some(v => v === borrowerId)) {
      return "Borrower cannot be selected as a co-maker.";
    }

    // Must be unique
    if (new Set(selectedIds).size !== selectedIds.length) {
      return "Co-makers must be unique.";
    }

    if (includeAmountRequirement && max > 0 && loanAmount > 0) {
      if (accumulatedAmount > loanAmount + tolerance) {
        return "Unable to save. Accumulated amount cannot exceed the remaining target.";
      }

      if (remainingTarget > tolerance) {
        return "Unable to save. The accumulated amount has not yet reached the required target.";
      }
    }

    return null;
  };

  validateCoMakers() {
    const err = this.computeCoMakersError({ includeAmountRequirement: true });
    this.setState({ coMakersError: err });
    return !err;
  }

  getCurrentCoMakerLabel = () => getCoMakerLabel(this.state.coMakerEntries.length);

  // Uses the capped/effective list so this always agrees with what
  // handleSave() actually submits.
  getAddedCoMakerTotal = () => getCoMakerTotal(this.getEffectiveCoMakerEntries());

  getAvailableCoMakers = () => {
    const selectedIds = new Set(
      (this.state.coMakerEntries || [])
        .map(entry => String(entry.id))
        .filter(Boolean)
    );
    const applicantId = String(this.props.memberId);

    return (this.state.coMakers || []).filter(option => {
      const optionId = String(option.value);
      return optionId !== applicantId && !selectedIds.has(optionId);
    });
  };

  handleCoMakerSelection = (selectedOption) => {
    this.setState({ selectedCoMakerId: selectedOption?.value || null }, () => {
      this.enforceCoMakerLimit();
      this.setState({ coMakersError: this.computeCoMakersError() });
      if (selectedOption?.value) {
        this.checkPBAndWarn(selectedOption.value, "co-maker");
      }
    });
  };

  handleCoMakerAmountChange = (event) => {
    const nextValue = event.target.value;
    const loanAmount = normalizeAmount(this.state.data?.principal);
    const currentTotal = this.getAddedCoMakerTotal();
    const remainingTarget = Math.max(0, loanAmount - currentTotal);
    const enteredAmount = Number(nextValue);

    if (loanAmount > 0 && nextValue !== "" && Number.isFinite(enteredAmount) && enteredAmount > remainingTarget) {
      this.setState({
        coMakerAmount: nextValue,
        coMakersError: "Accumulated amount cannot exceed the remaining target."
      });
    } else {
      this.setState({
        coMakerAmount: nextValue,
        coMakersError: null
      });
    }
  };

  handleAddCoMaker = () => {
    // No cap on the number of co-makers — adding is only bounded by the
    // amount already covering the loan principal (checked below).
    const selectedMember = this.state.coMakers.find(entry => String(entry.value) === String(this.state.selectedCoMakerId));
    const amount = Number(this.state.coMakerAmount);
    const loanAmount = normalizeAmount(this.state.data?.principal);

    if (!selectedMember) {
      this.setState({ coMakersError: "Please select a co-maker from the list." });
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      this.setState({ coMakersError: "Please enter a valid co-maker amount." });
      return;
    }

    const existingIds = this.state.coMakerEntries.map(entry => String(entry.id));
    if (existingIds.includes(String(selectedMember.value))) {
      this.setState({ coMakersError: "This co-maker has already been added." });
      return;
    }

    const remainingTarget = Math.max(0, loanAmount - this.getAddedCoMakerTotal());
    if (amount > remainingTarget) {
      this.setState({ coMakersError: "Accumulated amount cannot exceed the remaining target." });
      return;
    }

    const nextEntries = [
      ...this.state.coMakerEntries,
      {
        id: selectedMember.value,
        name: selectedMember.name || selectedMember.label,
        label: selectedMember.label,
        identification_number: selectedMember.identification_number || '',
        last_name: selectedMember.last_name || '',
        first_name: selectedMember.first_name || '',
        middle_name: selectedMember.middle_name || '',
        status: selectedMember.status || 'active',
        amount,
      }
    ];

    const canContinue = canAddMoreCoMakers(nextEntries, loanAmount);

    this.setState({
      coMakerEntries: nextEntries,
      selectedCoMakerId: null,
      coMakerAmount: "",
      coMakersError: canContinue ? null : null
    }, () => {
      this.enforceCoMakerLimit();
    });
  };

  handleRemoveCoMaker = (indexToRemove) => {
    const nextEntries = this.state.coMakerEntries.filter((_, index) => index !== indexToRemove);

    this.setState({
      coMakerEntries: nextEntries,
      coMakersError: null,
    }, () => {
      this.enforceCoMakerLimit();
    });
  };



  handleNumInstallments(event) {
    var data  = this.state.data;

    data.num_installments = event.target.value;

    this.updateData(data);
  }

  handleTerm(event) {
    var data  = this.state.data;

    data.term = event.target.value;

    this.updateData(data);
  }

  handleVoucherParticular(event) {
    var data  = this.state.data;

    data.data.voucher.particular  = event.target.value;

    this.updateData(data);
  }

handlePaidLoans = (paidLoans) => {
  this.setState(prev => ({
    paidLoansFromChild: paidLoans,
    data: { ...prev.data, paid_loans: paidLoans }
  }), () => {
    // Compute loanBalancesById including total_paid
    const loanBalancesById = this.state.paidLoansFromChild.reduce((acc, loan) => {
      acc[loan.id] = {
        principal_balance: Number(loan.principal_balance || 0),
        interest_balance:  Number(loan.interest_balance  || 0),
        total_balance:     Number(loan.total_balance || 0),
        total_paid:        Number(loan.total_paid || 0)
      };
      return acc;
    }, {});
    console.log("loanBalancesById:", loanBalancesById);
    this.setState({ loanBalancesById });
  });
}


  handleSave() {
    const context = this;
    const state   = context.state;
    // need changes 
  //   if (!state.data.paid_loans || state.data.paid_loans.length === 0) {
  //   alert("Active loans are required.");
  //   return;
  // }

    this.setState({
      isSaving: true
    });
    const formData = new FormData();

    if(state.coMakerProfilePicture) {
      formData.append('co_maker_profile_picture', state.coMakerProfilePicture);
    }

    if(state.coMakerThreeProfilePicture) {
      formData.append('co_maker_three_profile_picture', state.coMakerThreeProfilePicture);
    }

    formData.append("payment_type", state.paymentType);
    formData.append("sub_type", state.subType);

    // FOR MOBILE NUMBER
    formData.append('mobile_number', state.memberMobileNumber);

    // No count cap — submit every co-maker that was added, matching
    // exactly what the UI displayed/validated (getEffectiveCoMakerEntries).
    const coMakersPayload = state.coMakerEntries.map(entry => ({
      id: entry.id,
      name: entry.name || entry.label,
      amount: entry.amount,
      identification_number: entry.identification_number,
      last_name: entry.last_name,
      first_name: entry.first_name,
      middle_name: entry.middle_name,
      status: entry.status,
    }));

    const payload = {
      ...(state.data || {}),
      data: {
        ...((state.data && state.data.data) || {}),
        co_makers: coMakersPayload,
      },
    };

    // formData.append('payload', JSON.stringify(state.data));
    formData.append("payload", JSON.stringify(payload));
    formData.append('authenticity_token', context.props.authenticityToken);

    $.ajax({
      url: "/api/v1/loans/save",
      method: "POST",
      data: formData,
      contentType: false,
      processData: false,
      cache: false,
      success: function(response) {
        window.location.href="/loans/" + response.id;
      },
      error: function(response) {
        try {
          context.setState({
            errors: JSON.parse(response.responseText),
            isSaving: false
          });
        } catch(err) {
          alert("Something went wrong");
          context.setState({
            errors: false,
            isSaving: false
          });
        }
      }
    });
  }

  handleCancel() {
    window.location.href="/members/" + this.props.memberId + "/display";
  }

  handleLoanProductType(event) {
    var data  = this.state.data;

    data.loan_product_type_id = event.target.value;

    this.updateData(data);
  }
  
  handleLoanProductTag(event) {
    var data  = this.state.data;

    data.loan_product_tagging_id = event.target.value;

    this.updateData(data);
  }
  
  renderLoanProductTagging() {
    var data                = this.state.data;
    var loanProductTagging  = this.state.loanProductTagging || [];
    var display             = [];
    console.log(loanProductTagging)
    display.push(
      <option value="" key="empty-loan-product-type">
        -- SELECT --
      </option>
    )

    for(var i = 0; i < loanProductTagging.length; i++) {
      display.push(
        <option value={loanProductTagging[i].id} key={"loan-product-tag-" + loanProductTagging[i].id}>
          {loanProductTagging[i].name}
        </option>
      )
    }

    return display;
  }

  handleLoanProduct(event) {
    var data    = this.state.data;
    var context = this;

    data.loan_product_id  = event.target.value;

    this.setState({
      coMakerEntries: [],
      selectedCoMakerId: null,
      coMakerAmount: "",
      coMakersError: null,
      pbErrorOn: null,
    });

    // Fetch loan_product_types
    $.ajax({
      url: "/api/loan_product_taggings",
      data: {
        loan_product_id: data.loan_product_id
      },
      method: 'GET',
      success: function(response) {
        console.log("Got Loan Product Types");
        console.log(response);
        
        var data = context.state.data;

        if(response.loan_product_tagging.length > 0) {
          data.loan_product_tagging_id = response.loan_product_tagging[0].id;
        }

        context.setState({
          loanProductTagging: response.loan_product_tagging,
          data: data,

          // CLEAR CO-MAKER FIELDS WHEN LOAN PRODUCT CHANGES
          firstCoMaker: null,
          secondCoMaker: null,
          thirdCoMaker: null,
          coMakersError: null,
          pbErrorOn: null,

        }, () => {
          context.enforceCoMakerLimit();
        });
      }
    })

    this.updateData(data);
  }

  renderLoanProducts() {
    var data                = this.state.data;
    var loanProducts        = this.state.loanProducts;
    var loanProductsDisplay = [];

    loanProductsDisplay.push(
      <option value="" key={"empty-loan-product"}>
        -- SELECT --
      </option>
    );

    for(var i = 0; i < loanProducts.length; i++) {
      loanProductsDisplay.push(
        <option value={loanProducts[i].id} key={"loan-product-" + loanProducts[i].id}>
          {loanProducts[i].name}
        </option>
      );
    }

    return loanProductsDisplay;
  }

  renderLoanProductTypes() {
    var data              = this.state.data;
    var loanProductTypes  = this.state.loanProductTypes || [];
    var display           = [];

    display.push(
      <option value="" key="empty-loan-product-type">
        -- SELECT --
      </option>
    )

    for(var i = 0; i < loanProductTypes.length; i++) {
      display.push(
        <option value={loanProductTypes[i].id} key={"loan-product-type-" + loanProductTypes[i].id}>
          {loanProductTypes[i].name}
        </option>
      )
    }

    return display;
  }
  

  renderNumInstallmentOptions() {
    var term  = this.state.data.term;
    var termItems = [];

    if(term == "weekly") {
      termItems.push(
        <option value={15} key={"weekly-" + 15}>
          15
        </option>
      );

      termItems.push(
        <option value={25} key={"weekly-" + 25}>
          25
        </option>
      );

      termItems.push(
        <option value={35} key={"weekly-" + 35}>
          35
        </option>
      );

      termItems.push(
        <option value={50} key={"weekly-" + 50}>
          50
        </option>
      );

      termItems.push(
        <option value={75} key={"weekly-" + 75}>
          75
        </option>
      );
      
      termItems.push(
        <option value={100} key={"weekly-" + 100}>
          100
        </option>
      );

    } else if(term == "monthly") {
      termItems.push(
        <option value={3} key={"monthly-" + 3}>
          3
        </option>
      );

      termItems.push(
        <option value={6} key={"monthly-" + 6}>
          6
        </option>
      );

      termItems.push(
        <option value={9} key={"monthly-" + 9}>
          9
        </option>
      );

      termItems.push(
        <option value={12} key={"monthly-" + 12}>
          12
        </option>
      );
    } else if(term == "semi-monthly") {
      termItems.push(
        <option value={6} key={"semi-monthly-" + 6}>
          6
        </option>
      );
      termItems.push(
        <option value={8} key={"semi-monthly-" + 8}>
          8
        </option>
      );
      termItems.push(
        <option value={10} key={"semi-monthly-" + 10}>
          10
        </option>
      );
      termItems.push(
        <option value={12} key={"semi-monthly-" + 12}>
          12
        </option>
      );
      termItems.push(
        <option value={14} key={"semi-monthly-" + 14}>
          14
        </option>
      );
      termItems.push(
        <option value={16} key={"semi-monthly-" + 16}>
          16
        </option>
      );
      termItems.push(
        <option value={18} key={"semi-monthly-" + 18}>
          18
        </option>
      );
      termItems.push(
        <option value={20} key={"semi-monthly-" + 20}>
          20
        </option>
      );
      termItems.push(
        <option value={24} key={"semi-monthly-" + 24}>
          24
        </option>
      );
      termItems.push(
        <option value={36} key={"semi-monthly-" + 36}>
          36
        </option>
      );
      termItems.push(
        <option value={40} key={"semi-monthly-" + 40}>
          40
        </option>
      );
      termItems.push(
        <option value={48} key={"semi-monthly-" + 48}>
          48
        </option>
      );
      termItems.push(
        <option value={50} key={"semi-monthly-" + 50}>
          50
        </option>
      );
      termItems.push(
        <option value={60} key={"semi-monthly-" + 60}>
          60
        </option>
      );
      termItems.push(
        <option value={72} key={"semi-monthly-" + 72}>
          72
        </option>
      );
      termItems.push(
        <option value={80} key={"semi-monthly-" + 80}>
          80
        </option>
      );
      termItems.push(
        <option value={96} key={"semi-monthly-" + 96}>
          96
        </option>
      );
    }

    return termItems;
  }

  handleProjectTypeCategoryChanged(event) {
    this.setState({
      currentProjectTypeCategoryId: event.target.value
    });
  }
  handleTransferOptionChanged(event) {
    this.setState({
      currentBankTransferId: event.target.value
    });
  }

  handleBusinessPermitAvailableChanged(event) {
    const target  = event.target;
    const value   = target.type === 'checkbox' ? target.checked : target.value;

    var data  = this.state.data;
    data.data.business_permit_available  = value || false;

    this.setState({ data: data });
  }

  handleAdvanceInsuranceChanged(event) {
    const target  = event.target;
    const value   = target.type === 'checkbox' ? target.checked : target.value;

    var data  = this.state.data;
    data.data.advance_insurance_available  = value || false;

    this.setState({ data: data });
  }
  handleShareCapitalChanged(event) {
    const target  = event.target;
    const value   = target.type === 'checkbox' ? target.checked : target.value;

    var data  = this.state.data;
    data.data.share_capital_available  = value || false;

    this.setState({ data: data });
  }
  handleServiceFeeChanged(event) {
    const target  = event.target;
    const value   = target.type === 'checkbox' ? target.checked : target.value;

    var data  = this.state.data;
    data.data.service_fee_available  = value || false;

    this.setState({ data: data });
  }
  
  handleSMSFeeChanged(event) {
    const target  = event.target;
    const value   = target.type === 'checkbox' ? target.checked : target.value;

    var data  = this.state.data;
    data.data.sms_fee_available  = value || false;

    this.setState({ data: data });
  }

  handleCoMakerThreeProfilePictureSelected(event) {
    const context         = this;
    const fileInput       = event.target.files[0];
    const fileType        = fileInput['type'];
    const validFileTypes  = ['image/gif', 'image/jpeg', 'image/png'];

    if(fileType && validFileTypes.includes(fileType)) {
      try {
        Resizer.imageFileResizer(
          fileInput,
          300,
          300,
          "JPEG",
          100,
          0,
          (uri) => {
            console.log(uri);
            context.setState({
              coMakerThreeProfilePicture: uri
            })
          },
          "base64",
          200,
          200
        )
      } catch(err) {
        console.log(err);
        alert("Error resizing image file for co-maker");
      }
    } else {
      alert("Invalid image file!");
    }
  }

  handleCoMakerProfilePictureSelected(event) {
    const context         = this;
    const fileInput       = event.target.files[0];
    const fileType        = fileInput['type'];
    const validFileTypes  = ['image/gif', 'image/jpeg', 'image/png'];

    if(fileType && validFileTypes.includes(fileType)) {
      try {
        Resizer.imageFileResizer(
          fileInput,
          300,
          300,
          "JPEG",
          100,
          0,
          (uri) => {
            console.log(uri);
            context.setState({
              coMakerProfilePicture: uri
            })
          },
          "base64",
          200,
          200
        )
      } catch(err) {
        console.log(err);
        alert("Error resizing image file for co-maker");
      }
    } else {
      alert("Invalid image file!");
    }
  }

  handleInputMobileNumberValidator(e){
    if(/^[0-9 +]*$/.test(e.target.value)){
      // console.log("type:", e.target.value)
      this.setState({
        memberMobileNumber: e.target.value
      });

      // VALIDATE THE MOBILE NUMBER
      var regex = /((\+63)|0|63|)[.\- ]?9[0-9]{2}[.\- ]?[0-9]{3}[.\- ]?[0-9]{4}/
      if(regex.test(e.target.value) && 
                      !(e.target.value.substring(0,5) == "+6309") && 
                      !(e.target.value.substring(0,4) == "6309") &&
                      ((e.target.value.substring(0,3) == "639") || 
                        (e.target.value.substring(0,4) == "+639") || 
                        (e.target.value.substring(0,2) == "09") || 
                        (e.target.value.substring(0,1) == "9") )
      ){
        let mobileNumberExist = this.getMobileNumberExist(e.target.value); //Check if member mobile number is exist
        if(!mobileNumberExist){
          this.setState({
            isMobileNumberValid: true
          });
        }
        // this.setState({
        //   isMobileNumberValid: true
        // });
      }
      else{
        this.setState({
          isMobileNumberValid: false
        });
      }

      // RESTRICT THE MAX LENGTH OF MOBILE NUMBER 
      if(e.target.value.substring(0,3) == "639"){
        this.setState({
          mobileNumberMaxLength: 12
        });
        // if the mobile number length exceed to limit
        if(e.target.value.length > 12){
          this.setState({
            isMobileNumberValid: false
          });
        }
      }
      else if(e.target.value.substring(0,4) == "+639"){
        this.setState({
          mobileNumberMaxLength: 13
        });

        // if the mobile number length exceed to limit
        if(e.target.value.length > 13){
          this.setState({
            isMobileNumberValid: false
          });
        }
      }
      else if(e.target.value.substring(0,2) == "09"){
        this.setState({
          mobileNumberMaxLength: 11
        });

        // if the mobile number length exceed to limit
        if(e.target.value.length > 11){
          this.setState({
            isMobileNumberValid: false
          });
        }
      }
      else if(e.target.value.substring(0,1) == "9"){
        this.setState({
          mobileNumberMaxLength: 11
        });

        // if the mobile number length exceed to limit
        if(e.target.value.length == 11 || e.target.value.length > 10){
          this.setState({
            isMobileNumberValid: false
          });
        }

        // IF THE MOBILE NUMBER IS START WITH 9
        // this.setState({
        //   isMobileNumberValid: false
        // });
      }
      else{
        this.setState({
          mobileNumberMaxLength: false
        });
      }
    }
  }

  renderCoMakerProfilePicture() {
    if(this.state.coMakerProfilePicture) {
      return (
        <img
          src={this.state.coMakerProfilePicture}
        />
      );
    } else {
      return (
        <div>
          No profile picture selected
        </div>
      );
    }
  }

  renderCoMakerThreeProfilePicture() {
    if(this.state.coMakerThreeProfilePicture) {
      return (
        <img
          src={this.state.coMakerThreeProfilePicture}
        />
      );
    } else {
      return (
        <div>
          No profile picture selected
        </div>
      );
    }
  }

  render() {
    if(this.state.isLoading) {
      return  (
        <SkCubeLoading/>
      );
    } else {
      var data  = this.state.data;
      var coMakerOne  = { 
        value: data.data.co_maker_one.id,
        label: data.data.co_maker_one.last_name + ", " + data.data.co_maker_one.first_name
      };

      var businessPermitAvailable = this.state.data.data.business_permit_available || false;
      var advanceInsuranceAvailable = this.state.data.data.advance_insurance_available || false;
      var shareCapitalAvailable = this.state.data.data.share_capital_available || false;
      var serviceFeeAvailable = this.state.data.data.service_fee_available || false;
      var smsFeeAvailable = this.state.data.data.sms_fee_available || false;

      // Keep your PB disable behavior
    const isBusy = this.state.isSaving || this.state.isActive;
    const loanAmount = normalizeAmount(this.state.data?.principal);
    const addedTotal = this.getAddedCoMakerTotal();
    const remainingTarget = Math.max(0, loanAmount - addedTotal);
    const enteredAmount = Number(this.state.coMakerAmount);
    const exceedsRemainingTarget = loanAmount > 0 && Number.isFinite(enteredAmount) && enteredAmount > remainingTarget;
    const pbLimitHit = this.state.coMakersError?.includes("Principal Borrower");
    const disableSecondDueToPB = pbLimitHit && this.state.pbErrorOn === 'first';
    const disableThirdDueToPB  = pbLimitHit && (this.state.pbErrorOn === 'first' || this.state.pbErrorOn === 'second');

      return  (
        <div>
          {this.renderErrorDisplay()}
          {/* <div className="card">
            <div className="card-body">
              <div className="row">
                <div className="col-md-4 col-xs-12">
                  <div className="form-group">
                    <label>
                      Pangalan ng Co-maker (Kamag-anak)
                    </label>
                    <input
                      className="form-control"
                      value={data.data.co_maker_two}
                      onChange={this.handleCoMakerTwo.bind(this)}
                      disabled={this.state.isSaving || this.state.isActive || !this.props.settings.use_co_maker_two }
                    />
                    <hr/>
                    <label>
                      Profile Picture (Kamag-anak)
                    </label>
                    <br/>
                    <input
                      type="file"
                      className="form-control"
                      accepts="image/*"
                      disabled={this.state.isSaving || this.state.isActive || !this.props.settings.use_co_maker_two }
                      capture="user"
                      onChange={this.handleCoMakerProfilePictureSelected.bind(this)}
                    />
                    <br/>
                    {this.renderCoMakerProfilePicture()}
                  </div>
                </div>
                <div className="col-md-4 col-xs-12">
                  <div className="form-group">
                    <label>
                      Pangalan ng Co-maker (Hindi kamag-anak / kapitbahay)
                    </label>
                    <input
                      className="form-control"
                      value={data.data.co_maker_three}
                      onChange={this.handleCoMakerThree.bind(this)}
                      disabled={this.state.isSaving || this.state.isActive || !this.props.settings.use_co_maker_three }
                    />
                    <hr/>
                    <label>
                      Profile Picture (Hindi Kamag-anak / kapitbahay)
                    </label>
                    <br/>
                    <input
                      type="file"
                      className="form-control"
                      accepts="image/*"
                      disabled={this.state.isSaving || this.state.isActive || !this.props.settings.use_co_maker_three }
                      capture="user"
                      onChange={this.handleCoMakerThreeProfilePictureSelected.bind(this)}
                    />
                    <br/>
                    {this.renderCoMakerThreeProfilePicture()}
                  </div>
                </div>
                <div className="col-md-4 col-xs-12">
                  <div className="form-group">
                    <label>
                      Pangalan ng Co-maker (Kasama sa sentro)
                    </label>
                    <Select
                      value={coMakerOne}
                      options={this.state.coMakers}
                      onChange={this.handleCoMakerOne.bind(this)}
                      isDisabled={this.state.isSaving || this.state.isActive || !this.props.settings.use_co_maker_one }
                    />
                  </div>
                </div>
              </div>
            </div>
          </div> */}
          <div className="row">
            <div className="col">
              <div className="form-group">
                <label style={{ fontWeight: "bold" }}>
                  <span style={{ color: "red" }}>
                    {"*"}
                  </span>
                  <span>
                    {" PN Number"}
                  </span>
                </label>
                <input
                  className="form-control"
                  value={data.pn_number}
                  onChange={this.handlePnNumber.bind(this)}
                  disabled={this.state.isSaving || this.state.isActive}
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>
                  CLIP Number
                </label>
                <input
                  className="form-control"
                  value={data.data.clip_number}
                  onChange={this.handleClipNumber.bind(this)}
                  disabled={this.state.isSaving || this.state.isActive}
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label style={{ fontWeight: "bold" }}>
                  <span style={{ color: "red" }}>
                    {"*"}
                  </span>
                  <span>
                    {" Date Prepared"}
                  </span>
                </label>
                <input
                  className="form-control"
                  type="date"
                  value={data.date_prepared}
                  onChange={this.handleDatePrepared.bind(this)}
                  disabled={this.state.isSaving || this.state.isActive}
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>
                  Date Released
                </label>
                <input
                  className="form-control"
                  type="date"
                  value={data.date_released}
                  onChange={this.handleDateReleased.bind(this)}
                  disabled={this.state.isSaving || this.state.isActive}
                />
              </div>
            </div>
          </div>
          <h5>
            Loan Information
          </h5>
          <div className="card">
            <div className="card-body">
              <div className="row">
                <div className="col">
                  <div className="form-group">
                    <label style={{ fontWeight: "bold" }}>
                      <span style={{ color: "red" }}>
                        {"*"}
                      </span>
                      <span>
                        {" Halaga ng Hinihiram"}
                      </span>
                    </label>
                    <input
                      className="form-control"
                      type="number"
                      value={data.principal}
                      onChange={this.handlePrincipal.bind(this)}
                      disabled={this.state.isSaving || this.state.isActive}
                    />
                  </div>
                </div>
                <div className="col">
                  <div className="form-group">
                    <label>
                      Loan Product
                    </label>
                    <select
                      className="form-control"
                      value={data.loan_product_id || "-1"}
                      onChange={this.handleLoanProduct.bind(this)}
                      disabled={this.state.isSaving || this.state.isActive}
                    >
                      {this.renderLoanProducts()}
                    </select>
                  </div>
                </div>
                <div className="col">
                  <div className="form-group">
                    <label>
                      Loan Product Tag
                    </label>
                    <select
                      className="form-control"
                      value={data.loan_product_tagging_id || "-1"}
                      onChange={this.handleLoanProductTag.bind(this)}
                      disabled={this.state.isSaving || this.state.isActive}
                    >
                      {this.renderLoanProductTagging()}
                    </select>
                  </div>
                </div>
                <div className="col">
                  <div className="form-group">
                    <label>
                      Term
                    </label>
                    <select
                      className="form-control"
                      value={data.num_installments}
                      onChange={this.handleNumInstallments.bind(this)}
                    >
                      {this.renderNumInstallmentOptions()}
                    </select>
                  </div>
                </div>
                <div className="col">
                  <div className="form-group">
                    <label>
                      Mode of Payment
                    </label>
                    <select
                      className="form-control"
                      value={data.term}
                      onChange={this.handleTerm.bind(this)}
                    >
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="semi-monthly">Semi-monthly</option>
                    </select>
                  </div>
                </div>
              </div>
              <br />
              <div className='row'>
                <div className='col'>
                  <div className="form-group">
                    <label style={{ fontWeight: "bold" }}>
                      <span style={{ color: "red" }}>
                        {"*"}
                      </span>
                      <span>
                        {" Mobile Number"}
                      </span>
                    </label>
                    
                    <br />
                    <label style={{ color: "grey", fontWeight: "bold" }}>
                      Example: +639xxxxxxxxx | 639xxxxxxxxx | 09xxxxxxxxx | 9xxxxxxxxx
                    </label>
                    <div style={{ display: "flex", flexDirection: "row", alignItems: 'center', gap: "10px" }}>
                      <input
                        style={{ width: "150px" }}
                        className="form-control"
                        value={this.state.memberMobileNumber}
                        maxLength={this.state.mobileNumberMaxLength}
                        onChange={e=>{this.handleInputMobileNumberValidator(e)}}
                      />
                      <label style={{ color: this.state.isMobileNumberValid ? ( !this.state.isMobileNumberExist ? "green" : "red") : "red", fontWeight: "bold" }}>
                        {this.state.isMobileNumberValid ? (!this.state.isMobileNumberExist ? "Valid Mobile Number" : "This Mobile Number Is Already Exist") : "Invalid Mobile Number"}
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <hr/>
          <h5>
            Co-maker Information
          </h5>
          <div className="card">
            <div className="card-body">
              <div className="row align-items-end">
                <div className="col-md-5 col-xs-12">
                  <div className="form-group">
                    <label>{this.getCurrentCoMakerLabel()}</label>
                    <Select
                      value={this.getAvailableCoMakers().find(option => String(option.value) === String(this.state.selectedCoMakerId)) || null}
                      options={[{ value: "", label: "-- SELECT --"}, ...this.getAvailableCoMakers()]}
                      onChange={(opt) => this.handleCoMakerSelection(opt?.value ? opt : null)}
                      placeholder="-- SELECT --"
                      isDisabled={isBusy}
                    />
                  </div>
                </div>
                <div className="col-md-4 col-xs-12">
                  <div className="form-group">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <label>Amount</label>
                      {exceedsRemainingTarget && this.state.coMakerAmount !== "" && (
                        <div className="text-danger small" style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                          Accumulated amount cannot exceed the remaining target.
                        </div>
                      )}
                    </div>
                    <input
                      className="form-control"
                      type="number"
                      min="0"
                      step="0.01"
                      value={this.state.coMakerAmount}
                      onChange={this.handleCoMakerAmountChange}
                      disabled={isBusy}
                      style={{ textAlign: 'right' }}
                    />
                  </div>
                </div>
                <div className="col-md-3 col-xs-12">
                  <div className="form-group">
                    <label>&nbsp;</label>
                    <button
                      type="button"
                      className="btn btn-primary btn-block"
                      onClick={this.handleAddCoMaker}
                      disabled={
                        isBusy ||
                        !this.state.selectedCoMakerId ||
                        !this.state.coMakerAmount ||
                        addedTotal >= loanAmount ||
                        exceedsRemainingTarget
                      }
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <div className="alert alert-info py-2 mb-2" role="status">
                  <div><strong>Accumulated amount:</strong> {this.getAddedCoMakerTotal().toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  <div><strong>Remaining to target:</strong> {this.state.data?.principal ? (getCoMakerRemainingAmount(this.getEffectiveCoMakerEntries(), this.state.data.principal).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })) : 'N/A'}</div>
                </div>
                <div className="table-responsive">
                  <table className="table table-bordered table-sm">
                    <thead>
                      <tr>
                        <th style={{ width: '40px' }}></th>
                        <th>Co-maker</th>
                        <th>Identification Number</th>
                        <th>Last Name</th>
                        <th>First Name</th>
                        <th>Middle Name</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {this.state.coMakerEntries.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-muted">No co-makers added yet.</td>
                        </tr>
                      ) : (
                        this.state.coMakerEntries.map((entry, index) => (
                          <tr key={`${entry.id || index}-${index}`}>
                            <td>
                              <button
                                type="button"
                                className="btn btn-sm btn-danger"
                                onClick={() => this.handleRemoveCoMaker(index)}
                                title="Remove co-maker"
                              >
                                <span className="bi bi-x" />
                              </button>
                            </td>
                            <td>
                              <strong>{getCoMakerLabel(index)}</strong>
                            </td>
                            <td>{entry.identification_number || ''}</td>
                            <td>{entry.last_name || ''}</td>
                            <td>{entry.first_name || ''}</td>
                            <td>{entry.middle_name || ''}</td>
                            <td>{entry.status || 'active'}</td>
                            <td style={{ textAlign: 'right' }}>{Number(entry.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
          <br></br>
          <h5>
            Financial Information
          </h5>
          <div className="card">
            <div className="card-body">
              <ApplicationFormFinancialInformation
                data={this.state.data}
                updateData={this.updateData.bind(this)}
                disabled={this.state.isSaving || this.state.isActive}
                banks={this.props.banks}
              />
            </div>
          </div>
          <hr/>
          <h5>
            CLIP Beneficiary
          </h5>
          <div className="card">
            <div className="card-body">
              <ApplicationFormCLIPBeneficiary
                data={this.state.data}
                updateData={this.updateData.bind(this)}
                disabled={this.state.isSaving || this.state.isActive}
              />
            </div>
          </div>
          {/* <h5>
            Project Type
          </h5>
          <div className="card">
            <div className="card-body">
              <ApplicationFormProjectType
                projectTypeCategories={this.state.projectTypeCategories}
                updateData={this.updateData.bind(this)}
                currentProjectTypeCategoryId={this.state.currentProjectTypeCategoryId}
                handleProjectTypeCategoryChanged={this.handleProjectTypeCategoryChanged.bind(this)}
                disabled={this.state.isSaving || this.state.isActive}
                data={this.state.data}
              />
            </div>
//<<<<<<< active_loans_accounting_etry
          </div>
          {/* Active Loan */}
          <h5>
            Active Loan
          </h5>
          <div className="card">
            <div className="card-body">
            <ApplicationFormActiveLoans
                memberId={this.props.memberId}
                activeLoans={this.state.activeLoans}
                 loanProducts={this.state.loanProducts} 
                  onPaidLoansExtracted={this.handlePaidLoans}
                  paidLoans={this.state.paidLoansFromChild}
                  principal={this.state.data.principal}
              />
            </div>
          </div>
          <hr/>
          <h5>
            Bank Transfer
          </h5>
          <div className="card">
            <div className="card-body">
              <ApplicationTransferOption
                optionTransfer={this.state.optionTransfer}
                updateData={this.updateData.bind(this)}
                currentBankTransferId={this.state.currentBankTransferId}
                handleTransferOptionChanged={this.handleTransferOptionChanged.bind(this)}
                disabled={this.state.isSaving || this.state.isActive}
                data={this.state.data}
              />
            </div>
          </div>
          <h5>
            Other Parameters
          </h5>
          <div className="card">
            <div className="card-body">
              <input 
                type="checkbox" 
                checked={businessPermitAvailable}
                onChange={this.handleBusinessPermitAvailableChanged.bind(this)}
              />
              <label>
                Business Permit Available
              </label>
            </div>
          </div>
          <div className="card">
            <div className="card-body">
              <input 
                type="checkbox" 
                checked={advanceInsuranceAvailable}
                onChange={this.handleAdvanceInsuranceChanged.bind(this)}
              />
              <label>
                Off Insurance
              </label>
            </div>
          </div>
          <div className="card">
            <div className="card-body">
              <input 
                type="checkbox" 
                checked={shareCapitalAvailable}
                onChange={this.handleShareCapitalChanged.bind(this)}
              />
              <label>
                Off Sharecapital
              </label>
            </div>
          </div>
          
          <div className="card">
            <div className="card-body">
              <input 
                type="checkbox" 
                checked={serviceFeeAvailable}
                onChange={this.handleServiceFeeChanged.bind(this)}
              />
              <label>
                Off Service Fee
              </label>
            </div>
          </div>
          
          <div className="card">
            <div className="card-body">
              <input 
                type="checkbox" 
                checked={smsFeeAvailable}
                onChange={this.handleSMSFeeChanged.bind(this)}
              />
              <label>
                Off SMS Fee
              </label>
            </div>
          </div>




          <hr/>
          {this.renderErrorDisplay()}
          <div className="row">
            <div className="col">
              <div className="btn-group">
                <button
                  className="btn btn-primary"
                  onClick={this.handleSave.bind(this)}
                  disabled={(this.state.isSaving || this.state.isActive) || !this.state.isMobileNumberValid || this.state.isMobileNumberExist}
                >
                  <span className="bi bi-check"/>
                  Save
                </button>
                <button
                  className="btn btn-danger"
                  onClick={this.handleCancel.bind(this)}
                  disabled={this.state.isSaving || this.state.isActive}
                >
                  <span className="bi bi-x"/>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }
  }
}
